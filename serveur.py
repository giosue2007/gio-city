#!/usr/bin/env python3
"""
Gio City sur ton PC : http://127.0.0.1:8004

Ce petit serveur donne les fichiers de la ville au navigateur, et il lance aussi
Gio Hôtel, FC Gio, Gio Bank et Lunéa s'ils sont installés et pas encore allumés. Quand tu fais
Ctrl + C, il arrête seulement les sites qu'il a lancés lui-même.
Il n'a besoin que de Python : rien d'autre à installer.
"""
import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ICI = Path(__file__).resolve().parent
SITE = ICI / "site"
JOURNAUX = ICI / "journaux"
VERSION = "1.1"


def lire_sites():
    return json.loads((SITE / "sites.json").read_text(encoding="utf-8"))


def ouvert(port, attente=0.3):
    """Vrai si un site répond sur ce port de ton PC."""
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=attente):
            return True
    except OSError:
        return False


class Statique(SimpleHTTPRequestHandler):
    """Un site fait de simples pages (Lunéa). Les fichiers cachés (.git...) ne se lisent pas."""

    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".html": "text/html; charset=utf-8",
                      ".js": "text/javascript; charset=utf-8"}

    def send_head(self):
        chemin = Path(self.translate_path(self.path))
        dedans = chemin.relative_to(Path(self.directory).resolve())
        if any(p.startswith(".") for p in dedans.parts):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)

    def log_message(self, *args):
        pass


class Ville(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".json": "application/json",
                      ".svg": "image/svg+xml"}

    def do_GET(self):
        if self.path.split("?")[0] == "/api/sites":
            etat = json.dumps({s["id"]: ouvert(s["port"]) for s in lire_sites()}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(etat)))
            self.end_headers()
            self.wfile.write(etat)
        else:
            super().do_GET()

    def list_directory(self, path):
        self.send_error(404)

    def end_headers(self):
        # toujours redemander : après une mise à jour, tu vois tout de suite la nouvelle ville
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, *args):
        pass


def lancer_les_sites():
    """Allume les sites installés qui ne tournent pas encore."""
    lances = []
    for s in lire_sites():
        dossier = Path(s["dossier"]).expanduser().resolve()
        script = dossier / "scripts" / "start.sh"
        if ouvert(s["port"]):
            print(f"  {s['nom']} : déjà allumé")
        elif s.get("statique") and (dossier / "index.html").exists():
            pages = ThreadingHTTPServer(("127.0.0.1", s["port"]),
                                        partial(Statique, directory=str(dossier)))
            pages.daemon_threads = True
            threading.Thread(target=pages.serve_forever, daemon=True).start()
            print(f"  {s['nom']} : je l'allume")
        elif not script.exists():
            print(f"  {s['nom']} : pas installé ici, son bâtiment ne s'ouvrira pas")
        else:
            JOURNAUX.mkdir(exist_ok=True)
            env = {**os.environ, "OPEN_BROWSER": "false", "PORT": str(s["port"])}
            with open(JOURNAUX / f"{s['id']}.log", "w", encoding="utf-8") as journal:
                lances.append(subprocess.Popen(
                    ["bash", str(script)], env=env, stdin=subprocess.DEVNULL, stdout=journal,
                    stderr=subprocess.STDOUT, start_new_session=True))
            print(f"  {s['nom']} : je l'allume")
    return lances


def arreter(lances):
    for p in lances:
        if p.poll() is None:
            os.killpg(p.pid, signal.SIGTERM)
    for p in lances:
        try:
            p.wait(5)
        except subprocess.TimeoutExpired:
            os.killpg(p.pid, signal.SIGKILL)


def ouvrir_navigateur(adresse):
    if shutil.which("cmd.exe"):                       # WSL : le navigateur de Windows
        commande, dossier = ["cmd.exe", "/c", "start", "", adresse], "/mnt/c"
    elif shutil.which("xdg-open"):
        commande, dossier = ["xdg-open", adresse], None
    else:
        return
    subprocess.run(commande, cwd=dossier if dossier and os.path.isdir(dossier) else None,
                   stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL, check=False)


def main():
    port = int(os.getenv("GIOCITY_PORT", "8004"))
    adresse = f"http://127.0.0.1:{port}"
    navigateur = os.getenv("OPEN_BROWSER", "true") == "true"
    if ouvert(port):
        print(f"Gio City est déjà allumée : {adresse}")
        if navigateur:
            ouvrir_navigateur(adresse)
        return
    serveur = ThreadingHTTPServer(("127.0.0.1", port), partial(Ville, directory=str(SITE)))
    serveur.daemon_threads = True
    for s in (signal.SIGTERM, signal.SIGHUP):         # fenêtre fermée : on range aussi
        signal.signal(s, lambda *_: sys.exit(0))
    print("Gio City")
    lances = [] if os.getenv("GIOCITY_SEULE") else lancer_les_sites()
    print(f"\nLa ville : {adresse}  (Ctrl + C pour tout arrêter)", flush=True)
    try:
        if navigateur:
            threading.Thread(target=lambda: (time.sleep(0.5), ouvrir_navigateur(adresse)),
                             daemon=True).start()
        serveur.serve_forever()
    except KeyboardInterrupt:
        print("\nÀ bientôt !")
    finally:
        arreter(lances)


if __name__ == "__main__":
    main()
