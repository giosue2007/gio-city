"""Vérifie que rien ne manque dans la ville, et que son petit serveur répond."""
import json
import re
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ICI))
import serveur

SITE = ICI / "site"


class Fichiers(unittest.TestCase):
    def test_chaque_import_existe(self):
        for f in (SITE / "js").rglob("*.js"):
            for chemin in re.findall(r'from "(\.[^"]+)"', f.read_text(encoding="utf-8")):
                self.assertTrue((f.parent / chemin).resolve().is_file(), f"{f.name} : {chemin}")

    def test_rien_ne_vient_d_internet(self):
        page = (SITE / "index.html").read_text(encoding="utf-8")
        self.assertNotRegex(page, r'(src|href)="(https?:)?//')

    def test_les_sites_ont_un_batiment(self):
        batiments = "".join(f.read_text(encoding="utf-8")
                            for f in (SITE / "js" / "batiments").glob("*.js"))
        for s in serveur.lire_sites():
            self.assertIn(f'site: "{s["id"]}"', batiments)
        ports = [s["port"] for s in serveur.lire_sites()]
        self.assertEqual(len(ports), len(set(ports)))


class SiteStatique(unittest.TestCase):
    def test_les_fichiers_caches_restent_caches(self):
        with tempfile.TemporaryDirectory() as d:
            dossier = Path(d).resolve()
            (dossier / "index.html").write_text("bonjour", encoding="utf-8")
            (dossier / ".git").mkdir()
            (dossier / ".git" / "config").write_text("secret", encoding="utf-8")
            s = ThreadingHTTPServer(("127.0.0.1", 0),
                                    partial(serveur.Statique, directory=str(dossier)))
            threading.Thread(target=s.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{s.server_port}"
            with urllib.request.urlopen(base + "/") as r:
                self.assertEqual(r.read(), b"bonjour")
            for chemin in ("/.git/config", "/%2egit/config"):
                with self.assertRaises(urllib.error.HTTPError) as e:
                    urllib.request.urlopen(base + chemin)
                self.assertEqual(e.exception.code, 404)
                e.exception.close()
            s.shutdown()
            s.server_close()


class Serveur(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.s = ThreadingHTTPServer(("127.0.0.1", 0),
                                    partial(serveur.Ville, directory=str(SITE)))
        threading.Thread(target=cls.s.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.s.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.s.shutdown()
        cls.s.server_close()

    def lire(self, chemin):
        with urllib.request.urlopen(self.base + chemin) as r:
            return r.headers["Content-Type"], r.read()

    def test_pages(self):
        self.assertIn(b"Gio City", self.lire("/")[1])
        self.assertIn("javascript", self.lire("/js/main.js")[0])
        self.assertIn("javascript", self.lire("/vendor/three.module.min.js")[0])

    def test_etat_des_sites(self):
        etat = json.loads(self.lire("/api/sites")[1])
        self.assertEqual(set(etat), {s["id"] for s in serveur.lire_sites()})
        self.assertTrue(all(isinstance(v, bool) for v in etat.values()))

    def test_les_dossiers_ne_se_lisent_pas(self):
        for chemin in ("/js/", "/../serveur.py", "/%2e%2e/serveur.py"):
            with self.assertRaises(urllib.error.HTTPError) as e:
                self.lire(chemin)
            self.assertEqual(e.exception.code, 404)
            e.exception.close()


if __name__ == "__main__":
    unittest.main()
