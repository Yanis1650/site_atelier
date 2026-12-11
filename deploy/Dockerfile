# Site de L'Atelier du Cuir servi par nginx (conventions du serveur drekky.fr : port exposé, jamais
# publié ; sans root, lecture seule). Contexte de build : la racine du projet. Aucune étape de build :
# le dossier site/ est servi tel quel.
# nginx 1.31.8 ou plus (failles d'octobre 2026), image officielle lancée sous l'utilisateur nginx
# (uid 101) : port 8080, pid et fichiers temporaires dans /tmp.
FROM nginx:1.31.8-alpine
RUN apk upgrade --no-cache \
 && rm -rf /usr/share/nginx/html/* \
 && sed -i -e '/^user /d' -e 's,^pid .*,pid /tmp/nginx.pid;,' /etc/nginx/nginx.conf
USER 101
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/securite.conf /etc/nginx/snippets/securite.conf
COPY site/ /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
