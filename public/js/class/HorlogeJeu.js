/*
 * HorlogeJeu.js
 **********************************************************************/

/**
 * Heure du serveur du jeu, à la seconde près, sans passer par un message
 * test sur le forum.
 *
 * Le serveur date chaque réponse (en-tête HTTP Date, à la seconde,
 * tronquée). Une réponse datée D, reçue entre t0 (envoi) et t1 (réception)
 * en heure du PC, dit que l'écart serveur − PC est compris entre D − t1 et
 * D + 1 s − t0. Chaque mesure resserre cet intervalle. Les mesures suivantes
 * sont envoyées pour que la date du serveur tombe pile sur un changement de
 * seconde d'après l'estimation : la réponse dit de quel côté on est, et
 * l'intervalle est à peu près coupé en deux à chaque fois, jusqu'au temps de
 * trajet de la requête.
 *
 * L'écart est gardé 15 minutes : l'horloge du PC dérive très peu entre-temps.
 *
 * @class HorlogeJeu
 */
const CLE_HORLOGE_JEU = "outiiil_horlogeJeu";
// durée (ms) pendant laquelle un écart mesuré est réutilisé
const DUREE_HORLOGE_JEU = 15 * 60 * 1000;
// nombre de mesures par synchronisation
const MESURES_HORLOGE_JEU = 8;
// fichier statique du jeu interrogé (HEAD : rien n'est téléchargé, aucune
// page du jeu n'est exécutée)
const URL_HORLOGE_JEU = "/images/icone/horloge.png";
// espace minimal (px) entre la boîte d'infos et la boîte du dessous
const ECART_BOITES_HORLOGE = 4;

class HorlogeJeu {
  /**
   * Écart mémorisé {ecart (ms, serveur − PC), marge (ms), quand}, ou null
   * s'il est absent ou trop vieux.
   */
  static memorise() {
    try {
      let m = JSON.parse(localStorage.getItem(CLE_HORLOGE_JEU));
      let age = m ? Date.now() - m.quand : -1;
      // âge négatif : l'horloge du PC a reculé depuis la mesure
      if (age >= 0 && age < DUREE_HORLOGE_JEU) return m;
    } catch (e) {}
    return null;
  }
  /**
   * Intervalle [bas, haut] de l'écart serveur − PC donné par une réponse
   * envoyée à t0 et reçue à t1, ou null si elle n'est pas datée.
   *
   * @private
   */
  static _intervalle(t0, t1, xhr) {
    let date = Date.parse((xhr && xhr.getResponseHeader && xhr.getResponseHeader("Date")) || "");
    if (isNaN(date)) return null;
    return { bas: date - t1, haut: date + 1000 - t0, trajet: t1 - t0 };
  }
  /**
   * Mesure l'écart serveur − PC.
   *
   * @return {Promise<Object>} {ecart, marge, quand}
   */
  static synchroniser() {
    let bas = -Infinity,
      haut = Infinity,
      trajet = 0,
      mesure = (n) =>
        new Promise((resolve, reject) => {
          let t0 = Date.now();
          $.ajax({ type: "HEAD", url: location.origin + URL_HORLOGE_JEU, cache: false }).always(
            (a, s, b) => {
              // jqXHR : 3e argument en succès, 1er en échec
              let xhr = a && a.getResponseHeader ? a : b,
                i = HorlogeJeu._intervalle(t0, Date.now(), xhr);
              if (!i) return reject(new Error("réponse du serveur sans date"));
              // intervalles incompatibles (horloge du PC changée en cours) :
              // on repart de cette mesure
              if (i.bas > haut || i.haut < bas) {
                bas = i.bas;
                haut = i.haut;
              } else {
                bas = Math.max(bas, i.bas);
                haut = Math.min(haut, i.haut);
              }
              trajet = i.trajet;
              resolve();
            },
          );
        }).then(() => {
          if (n <= 1) return;
          // prochain changement de seconde du serveur, d'après l'estimation,
          // atteint par la requête à mi-trajet
          let ecart = (bas + haut) / 2,
            cible = Math.ceil((Date.now() + ecart + trajet / 2 + 50) / 1000) * 1000,
            attente = cible - ecart - trajet / 2 - Date.now();
          return new Promise((r) => setTimeout(r, Math.max(0, attente))).then(() => mesure(n - 1));
        });
    return mesure(MESURES_HORLOGE_JEU).then(() => {
      let m = {
        ecart: Math.round((bas + haut) / 2),
        marge: Math.round((haut - bas) / 2),
        quand: Date.now(),
      };
      localStorage.setItem(CLE_HORLOGE_JEU, JSON.stringify(m));
      return m;
    });
  }
  /**
   * Heure du serveur (ms) d'après l'écart `m`.
   */
  static maintenant(m) {
    return Date.now() + m.ecart;
  }
  /**
   * Heure du jeu (Paris) au format 17:16:01.
   */
  static format(ms) {
    return new Date(ms).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour12: false });
  }
  /**
   * Place l'horloge en tête du contenu de la boîte d'infos du jeu (entre le
   * titre et les ressources : hors du contenu, elle n'est pas affichée),
   * si elle n'y est pas : la ponte depuis la boîte Ponte remplace le contenu
   * de cette boîte, l'horloge y revient à la seconde suivante.
   *
   * @return {Boolean} false si la boîte d'infos est absente
   */
  static _placer(texte, titre) {
    let $contenu = $("#boiteInfo .contenu_boite_info");
    if (!$contenu.length) return false;
    if (!$("#o_horlogeJeu").length) {
      $contenu.prepend(
        `<div id="o_horlogeJeu" class="centre cursor"><span class="gras"></span></div>`,
      );
      HorlogeJeu._suivre($contenu[0]);
    }
    $("#o_horlogeJeu").attr("title", titre).find("span").text(texte);
    return true;
  }
  /**
   * Suit la hauteur du contenu de la boîte d'infos pour que la boîte en
   * dessous (Toolzzz ou Compte+) ne la chevauche pas. Les deux boîtes sont
   * placées à une hauteur fixe par le jeu, et l'écart entre elles change d'un
   * téléphone à l'autre (bandeau de pub, taille du texte, message en attente) :
   * on mesure plutôt qu'on suppose.
   *
   * @private
   */
  static _suivre(contenu) {
    if (!HorlogeJeu._observateur) {
      HorlogeJeu._observateur = new ResizeObserver(() => HorlogeJeu._decaler());
      $(window).on("resize", () => HorlogeJeu._decaler());
    }
    // la boîte Ponte remplace le contenu : on suit le nouveau
    HorlogeJeu._observateur.disconnect();
    HorlogeJeu._observateur.observe(contenu);
    HorlogeJeu._decaler();
  }
  /**
   * Descend la boîte sous la boîte d'infos de ce qu'il faut pour laisser
   * ECART_BOITES_HORLOGE px entre les deux, et pas plus.
   *
   * @private
   */
  static _decaler() {
    let contenu = $("#boiteInfo .contenu_boite_info")[0],
      boite = document.getElementById("boiteComptePlus");
    // boîte d'infos cachée (menu replié sur téléphone) : rien à mesurer, le
    // suivi de taille rappelle quand elle s'affiche
    if (!contenu || !boite || !contenu.offsetHeight) return;
    boite.style.marginTop = "";
    let ecart = Math.ceil(
      contenu.getBoundingClientRect().bottom +
        ECART_BOITES_HORLOGE -
        boite.getBoundingClientRect().top,
    );
    if (ecart > 0) boite.style.marginTop = ecart + "px";
  }
  /**
   * Affiche l'horloge sous le titre de la boîte d'infos (pseudo), mise à jour
   * pile au changement de seconde du serveur. Un clic la resynchronise.
   */
  static afficher() {
    let m = null,
      minuterie = null,
      enCours = false,
      texte = "…",
      titre = "Heure du jeu : synchronisation avec le serveur…",
      tic = () => {
        let ms = HorlogeJeu.maintenant(m);
        texte = HorlogeJeu.format(ms);
        HorlogeJeu._placer(texte, titre);
        // resynchronisation quand l'écart a vieilli (page laissée ouverte)
        if (Date.now() - m.quand > DUREE_HORLOGE_JEU) return lancer(true);
        minuterie = setTimeout(tic, 1000 - (ms % 1000) + 5);
      },
      lancer = (forcer) => {
        // un clic pendant une synchronisation n'en lance pas une seconde
        if (enCours) return;
        enCours = true;
        clearTimeout(minuterie);
        let memo = !forcer && HorlogeJeu.memorise();
        titre = "Heure du jeu : synchronisation avec le serveur…";
        HorlogeJeu._placer(texte, titre);
        Promise.resolve(memo || HorlogeJeu.synchroniser())
          .finally(() => (enCours = false))
          .then(
            (r) => {
              m = r;
              titre = `Heure du jeu, à ±${m.marge} ms près (ton PC a ${HorlogeJeu.decalage(m.ecart)}). Clic : resynchroniser.`;
              tic();
            },
            () => {
              texte = "Heure indisponible";
              titre = "Heure du jeu : le serveur n'a pas donné son heure. Clic : réessayer.";
              HorlogeJeu._placer(texte, titre);
            },
          );
      };
    if (!HorlogeJeu._placer(texte, titre)) return;
    $(document).on("click", "#o_horlogeJeu", () => lancer(true));
    lancer(false);
  }
  /**
   * « 1,2 s de retard » / « 0,3 s d'avance » sur le serveur.
   */
  static decalage(ecart) {
    let s = (Math.abs(ecart) / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
    return ecart >= 0 ? `${s} s de retard` : `${s} s d'avance`;
  }
}
