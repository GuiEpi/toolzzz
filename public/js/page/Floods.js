/*
 * Floods.js
 **********************************************************************/

/**
 * Onglet « Floods » du menu d'alliance (alliance.php?Membres#floods) : tableau
 * des floods en cours de l'alliance, lus dans la section Toolzzz_Flood du
 * forum où chaque membre équipé de Toolzzz note les siens (cf. FloodPartage).
 *
 * @class PageFloods
 * @constructor
 */
class PageFloods {
  constructor() {
    this._charge = false;
  }
  /**
   * Injecte la section (masquée) et branche l'onglet.
   *
   * @method executer
   */
  executer() {
    if (!$("#o_ongletFloods").length || $("#o_floodsAlliance").length) return this;
    $("#alliance").after(`
      <div id='o_floodsAlliance' class='boite_amelioration simulateur centre' style='display:none;'>
        <h2>Floods en cours</h2>
        <p class='reduce'>Floods sur terrain de chasse lancés par les membres de l'alliance, tels que Toolzzz les a notés dans la section <b>Toolzzz_Flood</b> du forum. Seuls les floods lancés depuis un navigateur équipé de Toolzzz y figurent. Le terrain de la cible est estimé en enchaînant tous ces floods par ordre d'arrivée, à partir du terrain relevé au lancement du premier.</p>
        <div class='centre o_marginT15'>
          <button id='o_floodsActualiser' class='o_button f_info'>Actualiser</button>
          <span id='o_floodsStatut' class='reduce' style='margin-left:12px;'></span>
        </div>
        <table id='o_floodsListe' class='o_maxWidth centre o_marginT15' cellspacing='0'></table>
      </div>
    `);
    $("#o_floodsActualiser").click(() => this.charger());
    $("#o_ongletFloods").click((e) => {
      e.preventDefault();
      this.afficher();
    });
    if (location.hash === "#floods") this.afficher();
    return this;
  }
  /**
   * Affiche l'onglet à la place de la page (et de la carte), et charge les
   * floods à la première ouverture.
   *
   * @method afficher
   */
  afficher() {
    $("#alliance, #o_carteAlliance").hide();
    $("#o_floodsAlliance").show();
    if (!this._charge) this.charger();
    return this;
  }
  /**
   * Lit la section puis le sujet de chaque membre.
   *
   * @method charger
   */
  charger() {
    this._charge = true;
    let statut = $("#o_floodsStatut"),
      bouton = $("#o_floodsActualiser");
    bouton.prop("disabled", true);
    statut.text("Chargement…");
    FloodPartage.chargerAlliance(true, (faits, total) =>
      statut.text(`Lecture des sujets… (${faits}/${total})`),
    )
      .then((r) => {
        if (!r.section) {
          statut.text("");
          $("#o_floodsListe").html(
            `<tr><td><em>Ton alliance n'a pas encore de section <b>Toolzzz_Flood</b>. Un chef peut la créer depuis le forum d'alliance : icône Toolzzz, puis <b>Préparer le forum pour un SDC</b>.</em></td></tr>`,
          );
          return;
        }
        this._afficherTableau(FloodPartage.enchainer(r.floods));
        statut.text(
          `Mis à jour à ${moment().format("HH[h]mm")}` +
            (r.erreurs
              ? ` · ${r.erreurs} sujet${r.erreurs > 1 ? "s" : ""} illisible${r.erreurs > 1 ? "s" : ""}`
              : ""),
        );
      })
      .catch(() => {
        statut.text("");
        $.toast({
          ...TOAST_ERROR,
          text: "Impossible de lire la section Toolzzz_Flood du forum.",
        });
      })
      .then(() => bouton.prop("disabled", false));
    return this;
  }
  /**
   * Regroupe les floods d'un même lanceur sur une même cible qui arrivent
   * à la suite : rien d'autre de l'alliance ne touche la cible entre eux,
   * et moins de ECART_GROUPE_FLOOD entre deux arrivées (un flood optimisé).
   * Une attaque d'un autre membre au milieu coupe le groupe : l'ordre des
   * arrivées change ce que chacun prend.
   *
   * @param {Array} floods triés par arrivée
   * @return {Array} groupes (tableaux de floods), par première arrivée
   */
  static grouper(floods) {
    let groupes = [],
      dernier = {};
    floods.forEach((f) => {
      let g = dernier[f.cible],
        precedent = g && g[g.length - 1];
      if (
        precedent &&
        precedent.lanceur == f.lanceur &&
        f.arrivee - precedent.arrivee <= ECART_GROUPE_FLOOD
      )
        g.push(f);
      else groupes.push((dernier[f.cible] = [f]));
    });
    return groupes;
  }
  /**
   * @private
   * @method _afficherTableau
   */
  _afficherTableau(floods) {
    let esc = (t) => $("<div>").text(t).html(),
      lien = (p) => `<a href='Membre.php?Pseudo=${encodeURIComponent(p)}'>${esc(p)}</a>`,
      // la date seulement quand ce n'est pas aujourd'hui : la colonne reste
      // étroite (téléphone)
      heure = (ms) =>
        moment(ms).format(
          moment(ms).isSame(moment(), "day") ? "HH[h]mm[m]ss[s]" : "D MMM HH[h]mm[m]ss[s]",
        ),
      unites = (l) =>
        l.some((f) => f.unites == null)
          ? "?"
          : numeral(l.reduce((s, f) => s + f.unites, 0)).format(),
      terrain = (premier, dernier) =>
        premier.tdcAvant != null && dernier.tdcApres != null
          ? `${numeral(premier.tdcAvant).format()} → ${numeral(dernier.tdcApres).format()}`
          : "?",
      couleur = monProfil.parametre["couleur2"].valeur;
    if (!floods.length) {
      $("#o_floodsListe").html("<tr><td><em>Aucun flood en cours.</em></td></tr>");
      return;
    }
    floods = [...floods].sort((a, b) => a.arrivee - b.arrivee);
    let cibles = new Set(floods.map((f) => f.cible)).size,
      groupes = PageFloods.grouper(floods),
      // compte à rebours : un par flood (lignes de détail) et un par groupe
      // (celui de sa première attaque)
      restes = [],
      reste = (f) => {
        restes.push(f);
        return `<span id='o_floodReste${restes.length - 1}'></span>`;
      },
      ligne = (attrs, arrivee, l, dernier) =>
        `<tr ${attrs}>
          <td class='o_fArrivee'>${arrivee}</td>
          <td class='o_fDans'>${reste(l[0])}</td>
          <td class='o_fLanceur'>${lien(l[0].lanceur)}</td><td class='o_fCible'>${lien(l[0].cible)}</td>
          <td class='o_fUnites right'>${unites(l)}</td>
          <td class='o_fTdc right'>${terrain(l[0], dernier)}</td></tr>`,
      lignes = groupes.map((g, n) => {
        let premier = g[0],
          dernier = g[g.length - 1],
          fond = n % 2 ? "" : `background-color:${couleur};`,
          gras = premier.lanceur == monProfil.pseudo ? "gras" : "";
        if (g.length == 1)
          return ligne(`class='${gras}' style='${fond}'`, heure(premier.arrivee), g, premier);
        let fin = moment(dernier.arrivee).isSame(premier.arrivee, "day")
          ? moment(dernier.arrivee).format("HH[h]mm[m]ss[s]")
          : heure(dernier.arrivee);
        return (
          ligne(
            `class='o_floodGroupe cursor ${gras}' data-groupe='${n}' style='${fond}' title='Afficher le détail des attaques'`,
            `<span class='o_floodFleche'>▸</span> ${heure(premier.arrivee)} → ${fin} <em>(${g.length} attaques)</em>`,
            g,
            dernier,
          ) +
          g
            .map((f) =>
              ligne(
                `class='o_floodDetail o_floodDetail${n} reduce' style='display:none;${fond}'`,
                heure(f.arrivee),
                [f],
                f,
              ),
            )
            .join("")
        );
      });
    $("#o_floodsListe").html(
      `<thead><tr><th>Arrivée</th><th>Dans</th><th>Lanceur</th><th>Cible</th><th>Unités</th><th>TdC de la cible (estimé)</th></tr></thead>
      <tbody>${lignes.join("")}
        <tr class='reduce'><td colspan='6'><em>${floods.length} flood${floods.length > 1 ? "s" : ""} en cours sur ${cibles} cible${cibles > 1 ? "s" : ""}</em></td></tr>
      </tbody>`,
    );
    $("#o_floodsListe .o_floodGroupe").click((e) => {
      // un clic sur un pseudo ouvre son profil, pas le détail
      if ($(e.target).closest("a").length) return;
      let $groupe = $(e.currentTarget),
        $detail = $(`#o_floodsListe .o_floodDetail${$groupe.data("groupe")}`),
        ouvert = $detail.first().is(":visible");
      $detail.toggle(!ouvert);
      $groupe.find(".o_floodFleche").text(ouvert ? "▸" : "▾");
      $groupe.attr("title", ouvert ? "Afficher le détail des attaques" : "Masquer le détail");
    });
    restes.forEach((f, k) =>
      Utils.decreaseTime(Math.round((f.arrivee - Date.now()) / 1000), "o_floodReste" + k, {
        aZero: () => $("#o_floodReste" + k).text("arrivé"),
      }),
    );
  }
}
