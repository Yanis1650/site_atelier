"""Détoure la silhouette du logo (cavalier au lasso) en PNG transparent.

Pourquoi : le logo n'existe qu'en image carrée sur fond cuivre. Détourée, la silhouette sert de
masque CSS (mask-image) : le site la pose en noir sur le cuivre ou en cuivre sur le noir, à la taille
voulue, sans raccord de dégradé.

Lancer (Pillow du venv linkedin, -I car le logo est un fichier téléchargé) :
  python -I outils/silhouette.py site/images/logo-750.png site/images/silhouette.png
"""
import sys

from PIL import Image


def detourer(source, sortie):
    logo = Image.open(source).convert("L")
    # Le noir de la silhouette est à 0, le fond cuivre au-dessus de 100 (son bord le plus sombre) :
    # un fondu entre 20 et 60 garde l'anticrénelage des bords.
    alpha = logo.point(lambda v: 255 if v < 20 else 0 if v > 60 else int(255 * (60 - v) / 40))
    boite = alpha.getbbox()
    noir = Image.new("LA", logo.size, (0, 0))
    noir.putalpha(alpha)
    noir.crop(boite).save(sortie, optimize=True)
    return boite


if __name__ == "__main__":
    print("boîte :", detourer(sys.argv[1], sys.argv[2]))
