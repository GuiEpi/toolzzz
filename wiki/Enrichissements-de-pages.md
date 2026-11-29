## Enrichissements de pages

En plus des boîtes flottantes accessibles depuis la toolbar, Toolzzz **modifie ou enrichit la plupart des pages** de Fourmizzz pour y intégrer des informations utiles, des raccourcis, et des outils contextuels. Voici la liste complète des pages enrichies et ce que Toolzzz y apporte.

## Reine

Sur la page de la Reine (où tu lances tes pontes) :

- Une colonne **Terminé le** est ajoutée au tableau des pondes en cours, affichant la **date et l'heure exacte de fin** de chaque pond (au lieu du compteur relatif natif).
- Au clic sur l'icône d'une unité, ses **stats avec bonus de recherche** s'affichent (vie ajustée Bouclier, dégâts attaque/défense ajustés Armes).
- Les inputs et le slider du formulaire de ponte sont **corrigés** pour les comptes non-C+ (chez qui le natif est buggé).
- Le nombre de chaque unité compte **toute ton armée**, y compris les troupes parties en chasse ou en attaque, à condition qu'elles aient été lancées depuis ce navigateur avec Toolzzz. Le nombre d'ouvrières compte aussi celles parties avec tes convois en cours, que le jeu retire de l'entête le temps du trajet : Toolzzz les retrouve sur la page Convois, quel que soit le navigateur d'où le convoi est parti. Un convoi que tu reçois ne te prend aucune ouvrière.

> ![Slider de ponte corrigé pour non-C+](assets/wiki/reine-slider-compte-plus-like.png)

## Construction

- **Délai avant d'avoir les ressources** (sans Compte+, qui l'affiche déjà) : sous le coût d'une construction trop chère, une jauge par ressource manquante se remplit en direct, avec un compte à rebours et la date où tu pourras la lancer. Le calcul part de ta production du jour, champignonnière comprise et consommation de l'armée déduite (lue sur la page Ressources), c'est donc une estimation qui bouge avec ton terrain et ton armée. Si le coût dépasse ton entrepôt, Toolzzz l'indique ; si un prérequis manque, rien n'est affiché.
- Les niveaux de construction sont sync vers `localStorage` à chaque visite de la page. Les [courbes de coûts](Courbes-de-couts) y sont aussi accessibles.

## Laboratoire

- **Délai avant d'avoir les ressources** (sans Compte+, qui l'affiche déjà) : sous le coût d'une recherche trop chère, une jauge par ressource manquante se remplit en direct, avec un compte à rebours et la date où tu pourras la lancer. Le calcul part de ta production du jour, champignonnière comprise et consommation de l'armée déduite (lue sur la page Ressources), c'est donc une estimation qui bouge avec ton terrain et ton armée. Si le coût dépasse ton entrepôt, Toolzzz l'indique ; si un prérequis manque, rien n'est affiché.
- **Tooltip Bouclier** : au survol d'une recherche Bouclier, comparaison de la vie de l'AB actuelle vs celle au niveau supérieur — pour décider si la prochaine recherche en vaut le coup.
- **Tooltip Armes** : pareil pour les recherches d'Armes, comparaison des pertes estimées avant et après upgrade.
- Les niveaux de recherche sont sync vers `localStorage` à chaque visite de la page (utilisé par d'autres outils de l'extension).

## Ressources (Chasse)

Page `Ressources.php`, l'onglet où tu lances tes chasses :

- **Lanceur de chasse intégré** : calcule le nombre de chasses et le terrain par chasse selon la difficulté voulue, et les lance toutes à la suite.

  > ![Lanceur de chasse intégré](assets/wiki/lanceur-de-chasse.png)

- **Bouton "Annuler toutes les chasses"** ajouté dans le bloc des chasses en cours, pour rappeler tout le monde en un clic.
- **Affectation automatique des ouvrières** sur les terrains de chasse : compléter en Matériaux ou en Nourriture, ou maintenir un **ratio** nourriture / matériaux réglable au curseur, conservé après une chasse ou un flood (voir [Boîte Paramètres](Boite-Parametres)). Un réglage du ratio s'affiche dans les champs du jeu et s'enregistre avec son bouton.

  > ![Affectation auto des ouvrières sur les terrains de chasse](assets/wiki/affectation-auto.png)

## Armée

- Les **stats de l'armée totale** sont affichées avec bonus de recherche (HP total, dégâts attaque, dégâts défense), pour terrain de chasse, dôme et loge.

## Ennemie (page Attaquer)

C'est l'une des pages les plus enrichies par Toolzzz.

- **Formulaire de flood avancé** à côté du formulaire natif d'attaque : nombre d'attaques, délai entre chaque, méthode (Standard / Optimisée / Uniforme / Dégressive).
- **Stats armée live** : à mesure que tu modifies les unités envoyées, les stats totales (HP, attaque, défense) sont mises à jour en temps réel.
- Boutons **Sonder** / **Sonder direct** pour pré-remplir le formulaire avec une sonde (la première sonde disponible dans ton armée, en quantité configurée dans _Paramètres → Général_). _Sonder_ attend la minute pleine pour synchroniser, _Sonder direct_ envoie immédiatement.
- **Tooltip temps de trajet** vers cette cible.

## Membre (profil joueur)

- **Temps de trajet** vers la cible avec date et heure d'arrivée live (mise à jour seconde par seconde).
- Bouton **Surveiller ce joueur** pour ajouter / retirer du [Radar](Boite-Radar).

## Messagerie

- **Parsing au clic** des rapports de chasse et de combat directement dans la conversation — plus besoin de copier-coller dans la boîte d'analyse.
- **Bilan multi-rapports cumulé** si une conversation contient plusieurs RC d'affilée.
- **Coloration des messages** des joueurs surveillés via le Radar.

## Commerce (Convoi)

- **Info capacité d'étable** : affiche combien de ressources peut transporter une ouvrière à ton niveau d'Étable.
- **Ouvrières disponibles** : tes ouvrières moins celles sur le terrain de chasse, c'est-à-dire celles qui peuvent partir en convoi, et la quantité de ressources qu'elles peuvent porter.
- **Tableau des convois en cours** à la place de la liste du jeu : joueur, nourriture, matériaux, ouvrières parties (déduites de la charge), compte à rebours, heure de retour et lien Annuler, avec une ligne de total. Le bouton **Copier pour le forum** copie la liste prête à coller, et **Tout annuler** annule tous les convois d'un coup.
- Boutons **Arrondir** sur les champs Nourriture et Matériaux : arrondit la quantité au multiple exact de la capacité d'ouvrière, pour éviter de gaspiller la place du convoi.
- **Recalcul automatique** du nombre d'ouvrières quand tu modifies les ressources.
- Si le SDC est en place, le **tableau des commandes de l'alliance** et le bouton **Commander** apparaissent ici — voir la page dédiée [SDC — Commandes de ressources](SDC-Commandes-de-ressources).

## Chat

- Format **"Pseudo (datetime) :"** au lieu du natif inversé "datetime Pseudo :" — plus naturel à lire en survolant.
- Bouton **Citer** sur chaque message (insère une citation propre dans le champ de saisie).
- Flèches **Précédent / Suivant** pour changer de pack de smileys sans Compte+, sur le chat général et le chat d'alliance.
- Bouton **GIF** (avec ou sans Compte+) : il ouvre une recherche Giphy, avec les tendances par défaut. Un clic sur un GIF l'insère en `[img]` dans ton message, donc tout le monde le voit, même sans l'extension. Ta recherche est envoyée à Giphy. Sur Firefox, le bouton demande d'abord ton accord, une seule fois : clique sur « Autoriser » puis sur le bouton de la page qui s'ouvre.
- Coloration personnalisable selon ta palette d'apparence.

## Forum

- Bouton **Préparer le forum pour un SDC** (Système de Commandement) : crée automatiquement les sections cachées `Toolzzz_Commande`, `Toolzzz_Membre` et `Toolzzz_Flood` qui servent de stockage partagé pour les fonctionnalités d'utilitaire d'alliance. **Réservé aux chefs d'alliance**.
- Dans la section `Toolzzz_Commande`, les chefs disposent d'un **sélecteur pour changer l'état des commandes** (validation de la file du SDC) — voir [SDC — Commandes de ressources](SDC-Commandes-de-ressources).
- Voir [Boîte Paramètres → Utilitaire](Boite-Parametres#onglet-utilitaire) pour le contexte.

## Alliance Membres

- L'onglet **Carte** est injecté dans le menu — voir page dédiée [Carte d'alliance](Carte-d-alliance).
- Pour les non-C+, l'**épée** des membres attaquables ouvre directement la page d'attaque, comme en Compte+.
- Sur le tableau des membres, des colonnes Grade / Tdt (Temps de trajet) / Retour sont ajoutées si l'utilitaire d'alliance est en place — voir la page dédiée [SDC — Infos membres](SDC-Infos-membres).

## Alliance Forum (forum_menu)

- **Système utilitaire d'alliance** complet :
  - **Gestion des commandements** : ressources avec date cible, assignation par membre.
  - **Gestion des infos membres** : rangs, temps de trajet / retour, coordonnées partagées.
- Les chefs / officiers peuvent **assigner les rangs** des membres depuis cette interface.
- Toutes les données sont stockées dans les sections cachées du forum (donc partagées avec toute l'alliance qui a Toolzzz).

## ClassementAlliance (fiche d'une alliance)

- **Indicateurs attaquable / attaquant** pour les non-C+ (fonctionnalité native uniquement chez les C+) ; l'épée ouvre la page d'attaque.
- **Totaux cumulés** de l'alliance : terrain, fourmilière, technologie.

## Cross-page (visible partout)

- L'onglet **Carte** dans le menu d'alliance.
- L'onglet **Coûts** dans le menu colonie.
- **Tooltip enrichi** sur le bandeau de ressources Nourriture / Matériaux : capacité maximale, place libre, production du jour et **date à laquelle l'entrepôt sera plein**, à la seconde près (l'heure du retour des ouvrières qui le remplira). Pratique pour ne pas recevoir un convoi dans un entrepôt déjà plein. Si la production est négative, par exemple quand l'armée mange plus que la récolte, c'est la date à laquelle le stock sera vide qui s'affiche. La production compte la champignonnière et la consommation de l'armée.

> ![Tooltip enrichi sur le bandeau de ressources](assets/wiki/custom-tooltip-boite-infos.png)

- **Heure du jeu** en tête du bandeau de ressources, à la seconde près : l'heure du serveur, celle que donnent les messages du forum, sans avoir à poster un message pour la connaître puis lancer un minuteur. Toolzzz la mesure auprès du serveur (quelques secondes au premier affichage, puis toutes les 15 minutes) ; le survol indique sa précision, généralement quelques dizaines de millisecondes, et l'écart de ton ordinateur. Un clic la resynchronise.
- **Toast "Toolzzz mis à jour"** au premier chargement après une mise à jour de version.
- **Initialisation locale française** : moment.js, numeral.js, Highcharts, datepicker, sorts DataTables — tous les outils intégrés affichent les nombres et dates au format FR.
