"""Vérifie que rien ne manque dans la ville, et que son petit serveur répond."""
import json
import re
import sys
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

    def test_les_effets_ultra_sont_la(self):
        dossier = SITE / "vendor" / "jsm"
        for f in dossier.rglob("*.js"):
            for chemin in re.findall(r"from '(\.[^']+)'", f.read_text(encoding="utf-8")):
                self.assertTrue((f.parent / chemin).resolve().is_file(), f"{f.name} : {chemin}")

    def test_rien_ne_vient_d_internet(self):
        page = (SITE / "index.html").read_text(encoding="utf-8")
        self.assertNotRegex(page, r'(src|href)="(https?:)?//')

    def test_les_sites_ont_un_batiment(self):
        batiments = "".join(f.read_text(encoding="utf-8")
                            for f in (SITE / "js" / "batiments").glob("*.js"))
        for s in serveur.lire_sites():
            self.assertIn(f'site: "{s["id"]}"', batiments)
        interieurs = (SITE / "js" / "interieurs.js").read_text(encoding="utf-8")
        for s in serveur.lire_sites():
            self.assertIn(f'site: "{s["id"]}", nom:', interieurs)
        ports = [s["port"] for s in serveur.lire_sites()]
        self.assertEqual(len(ports), len(set(ports)))

    def test_les_meubles_du_debut_existent(self):
        js = SITE / "js"
        meubles = (js / "meubles.js").read_text(encoding="utf-8")
        catalogue = set(re.findall(r'^  (\w+): \["', meubles, re.M))
        self.assertGreater(len(catalogue), 40)
        maisons = (js / "maisons.js").read_text(encoding="utf-8")
        depart = maisons.split("const DEPART = [")[1].split("\n];")[0]
        poses = re.findall(r'\["(\w+)", -?[\d.]+', depart)
        self.assertGreater(len(poses), 40)
        self.assertEqual(set(poses) - catalogue, set())

    def test_chaque_bouton_de_deco_est_dans_la_page(self):
        page = (SITE / "index.html").read_text(encoding="utf-8")
        deco = (SITE / "js" / "deco.js").read_text(encoding="utf-8")
        for nom in set(re.findall(r'"#([a-z-]+)"', deco)):
            self.assertIn(f'id="{nom}"', page)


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
