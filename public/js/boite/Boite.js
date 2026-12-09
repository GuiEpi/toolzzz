/*
 * Boite.js
 * Hraesvelg
 **********************************************************************/

/**
 * Classe abstraite pour la creation de boite.
 *
 * @class Boite
 * @constructor
 */
class Boite {
  constructor(idBoite, titre, content = "") {
    /**
     * id de la boite.
     *
     * @private
     * @property titre
     * @type string
     */
    this._id = idBoite;
    /**
     * titre de la boite.
     *
     * @private
     * @property titre
     * @type string
     */
    this._titre = titre;
    /**
     * Contenue html de la boite.
     *
     * @private
     * @property content
     * @type string
     */
    this._content = content;
  }
  /**
   * Supprime la boite.
   *
   * @private
   * @method desctructor
   */
  destructor() {
    $("#" + this._id).remove();
  }
  /**
   * Affiche la boite.
   *
   * @private
   * @method afficher
   */
  afficher() {
    let bCreate = false;
    if (!$("#" + this._id).length) {
      $("body").append(
        `<div id='${this._id}' class='o_content'><span class='o_titre'>${this._titre}</span><div id="${this._id}Close" class='o_close'><b/><b/><b/><b/></div>${this._content}</div>`,
      );
      $("#" + this._id)
        .css({ top: Math.random() * 100 + 50 + "px", left: Math.random() * 250 + 100 + "px" })
        .draggable({
          handle: ".o_titre",
          stack: ".o_content",
          containment: "window",
          // containment se trompe pour une boîte fixe quand la page défile
          // (cas courant au doigt) : on la ramène dans l'écran au lâcher
          stop: () => Boite.garderVisible($("#" + this._id)),
        });
      bCreate = true;
    }
    $("#" + this._id).show(EFFET[monProfil.parametre["boiteShow"].valeur].toLowerCase(), () => {
      $(".o_content").css({
        "background-color": monProfil.parametre["couleur1"].valeur,
        "border-color": monProfil.parametre["couleur3"].valeur,
      });
      // à chaque ouverture : la position aléatoire de la 1ʳᵉ fois, un glisser
      // ou une rotation du téléphone ont pu la sortir de l'écran
      Boite.garderVisible($("#" + this._id));
    });
    return bCreate;
  }
  /**
   * Replace la boîte dans la fenêtre pour que son titre et sa croix de
   * fermeture restent atteignables. Sur téléphone, une boîte plus haute que
   * l'écran défile à l'intérieur (outiiil.css), elle est donc collée en haut.
   *
   * @static
   * @method garderVisible
   */
  static garderVisible($box) {
    if (!$box.length || !$box.is(":visible")) return;
    let rect = $box[0].getBoundingClientRect(),
      marge = 10;
    if (rect.right > window.innerWidth)
      $box.css("left", Math.max(0, window.innerWidth - rect.width - marge) + "px");
    if (rect.left < 0) $box.css("left", "0px");
    if (rect.bottom > window.innerHeight)
      $box.css("top", Math.max(0, window.innerHeight - rect.height - marge) + "px");
    if (rect.top < 0) $box.css("top", "0px");
  }
  /**
   * Cache la boite avec un effet de slide.
   *
   * @private
   * @method masquer
   */
  masquer() {
    $("#" + this._id).hide(EFFET[monProfil.parametre["boiteHide"].valeur].toLowerCase());
    return this;
  }
  /**
   * Applique le style propre à la boite.
   *
   * @private
   * @method css
   */
  css() {
    $(".o_titre").css("color", monProfil.parametre["couleurTitre"].valeur);
    $(".o_content").css({
      "background-color": monProfil.parametre["couleur1"].valeur,
      "border-color": monProfil.parametre["couleur3"].valeur,
    });
    $(".o_close b:nth-child(1)").css("border-top-color", monProfil.parametre["couleur1"].valeur);
    $(".o_close b:nth-child(2)").css("border-left-color", monProfil.parametre["couleur1"].valeur);
    $(".o_close b:nth-child(3)").css("border-bottom-color", monProfil.parametre["couleur1"].valeur);
    $(".o_close b:nth-child(4)").css("border-right-color", monProfil.parametre["couleur1"].valeur);
    $(".o_close")
      .css("background-color", monProfil.parametre["couleur2"].valeur)
      .hover(
        (e) => {
          $(e.currentTarget).animate({ "background-color": "#bb3333" }, 400);
        },
        (e) => {
          $(e.currentTarget).animate(
            { "background-color": monProfil.parametre["couleur2"].valeur },
            400,
          );
        },
      );
    $(".o_tabs > .ui-widget-header").css(
      "border-bottom-color",
      monProfil.parametre["couleur2"].valeur,
    );
    $(".o_content p, .o_content .o_label, .o_content label, .o_content table").css(
      "color",
      monProfil.parametre["couleurTexte"].valeur,
    );
    return this;
  }
  /**
   * Ajoute les evenements propres à la boite.
   *
   * @private
   * @method event
   */
  event() {
    let depart = null;
    $("#" + this._id + "Close")
      .click(() => this.masquer())
      // au doigt, on ferme dès le toucher relâché : le clic qui suit est
      // annulé, il ne dépend plus des événements souris simulés (un glisser
      // resté bloqué pouvait le détourner). Un doigt qui a glissé (défilement
      // commencé sur la croix) ne ferme pas.
      .on("touchstart", (e) => {
        let t = e.originalEvent.changedTouches[0];
        depart = { x: t.clientX, y: t.clientY };
      })
      .on("touchend", (e) => {
        let t = e.originalEvent.changedTouches[0];
        if (!depart || Math.hypot(t.clientX - depart.x, t.clientY - depart.y) > 10) return;
        depart = null;
        e.preventDefault();
        this.masquer();
      });
    return this;
  }
}
