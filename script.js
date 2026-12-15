(() => {
  "use strict";

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  const state = {
    scene: "entry",
    visited: ["entry"],
    objects: [],
    flavor: null,
    answers: [],
    ending: null,
    connection: 0,
    conversations: 0
  };

  const labels = {
    entry: "ANTES DE ENTRAR",
    gallery: "SALA 01 · EL PRINCIPIO",
    icecream: "RECUERDO 02 · LA PAUSA",
    walk: "RECUERDO 03 · EL CAMINO",
    last: "RECUERDO 04 · EL FINAL",
    final: "ARCHIVO · LO QUE QUEDA"
  };

  const descriptions = {
    photo: [
      "La fotografía",
      "La imagen está movida. Al fondo, dos figuras ocupan el mismo borde de luz. No recuerdas quién tomó la foto, pero reconoces la manera en que el día parecía no tener prisa."
    ],
    ticket: [
      "Dos entradas",
      "El papel se ha vuelto blando en los pliegues. Dos asientos juntos. No recuerdas la película; recuerdas que salieron hablando de cualquier otra cosa."
    ],
    receipt: [
      "Un recibo",
      "La tinta casi desapareció. Dos cafés, un agua. El recibo no demuestra nada, pero alguien decidió guardarlo."
    ],
    leaf: [
      "Una hoja prensada",
      "La guardaste entre las páginas de un libro. Ya no conserva el verde de aquel día, pero todavía mantiene la forma."
    ],
    voice: [
      "Una frase a medias",
      "«¿Crees que si…?» La frase se perdió entre el ruido de los buses. Quizá nunca tuvo final."
    ],
    photoWalk: [
      "Una foto movida",
      "La ciudad aparece inclinada. Una mano entró en el encuadre y tapó la mitad del cielo. Es una imagen imperfecta, por eso parece verdadera."
    ]
  };

  const persist = () => {
    try {
      const snapshot = {
        ...state,
        resumeScene: state.scene === "entry"
          ? (state.resumeScene || "gallery")
          : state.scene
      };
      localStorage.setItem("archivo014", JSON.stringify(snapshot));
    } catch(e) {}
  };

  const restore = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("archivo014"));

      if (
        saved &&
        (saved.resumeScene || saved.scene) &&
        (saved.resumeScene || saved.scene) !== "entry" &&
        (saved.resumeScene || saved.scene) !== "final"
      ) {
        Object.assign(state, saved);
        state.scene = saved.resumeScene || saved.scene;
      }
    } catch(e) {}
  };

  const updateUI = () => {
    $("#chapterIndicator").textContent =
      labels[state.scene] || "ARCHIVO 014";

    $("#progressText").textContent =
      `${state.objects.length + (state.flavor ? 1 : 0) + state.answers.length} / 8 PIEZAS`;

    $$(".map-list li").forEach(li =>
      li.classList.toggle("current", li.dataset.go === state.scene)
    );

    $("#journalItems").innerHTML =
      state.objects.length || state.flavor
        ? [
            ...state.objects.map(id =>
              `<article class="journal-entry">
                <b>${descriptions[id]?.[0] || id}</b>
                <p>${descriptions[id]?.[1] || ""}</p>
              </article>`
            ),
            ...(state.flavor ? [
              `<article class="journal-entry">
                <b>El helado de ${state.flavor}</b>
                <p>Una elección que el recuerdo ha decidido conservar.</p>
              </article>`
            ] : []),
            ...state.answers.map(a =>
              `<article class="journal-entry">
                <b>Una respuesta</b>
                <p>${a}</p>
              </article>`
            )
          ].join("")
        : '<p class="empty-note">Todavía no has recogido ningún recuerdo.</p>';

    persist();
  };

  function go(scene) {
    if (!labels[scene]) return;

    $$(".scene").forEach(el =>
      el.classList.toggle("active", el.dataset.scene === scene)
    );

    state.scene = scene;

    if (!state.visited.includes(scene)) {
      state.visited.push(scene);
    }

    updateUI();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addObject(id) {
    if (!state.objects.includes(id)) {
      state.objects.push(id);
    }

    updateUI();

    const [title, body] =
      descriptions[id] || ["Un fragmento", "El recuerdo no ofrece más detalles."];

    openModal(
      title,
      body,
      [["Volver a mirar", "close"], ["Seguir recorriendo", "close"]],
      "PIEZA INCORPORADA AL ARCHIVO"
    );
  }

  function openModal(
    title,
    body,
    actions = [["Continuar", "close"]],
    eyebrow = "ARCHIVO 014"
  ) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = `<p>${body}</p>`;
    $("#modalEyebrow").textContent = eyebrow;
    $("#modalActions").innerHTML = "";

    actions.forEach(([label, action]) => {
      const b = document.createElement("button");
      b.textContent = label;

      b.addEventListener("click", () => {
        closeModal();

        if (action === "gallery") go("gallery");
        else if (action === "icecream") go("icecream");
        else if (action === "walk") go("walk");
        else if (action === "last") go("last");
      });

      $("#modalActions").append(b);
    });

    $("#modalBackdrop").hidden = false;
  }

  function closeModal() {
    $("#modalBackdrop").hidden = true;
  }

  /* INTERACCIÓN DE LA HELADERÍA */

  function chooseFlavor(flavor) {
    state.flavor = flavor;
    state.connection += 1;
    state.conversations += 1;

    $$(".flavor").forEach(b =>
      b.classList.toggle("selected", b.dataset.flavor === flavor)
    );

    $(".companion-silhouette").classList.add("visible");

    $("#dialogTitle").textContent =
      `Dos cucharas de ${flavor.toLowerCase()}`;

    $("#dialogText").textContent =
      `La persona que te acompaña mira tu elección y sonríe, como si acabara de reconocer una costumbre. «${
        flavor === "Pistacho"
          ? "No sabía que te gustaba ese."
          : "Creo que ya sé por qué lo elegiste."
      }» Por un instante, la escena parece estar ocurriendo otra vez.`;

    $("#dialogChoices").innerHTML = "";

    const choices = [
      ["«Hoy quería probar algo distinto»", "distinto"],
      ["«Me acordé de aquella vez»", "recuerdo"],
      ["«¿Y tú qué vas a pedir?»", "preguntar"]
    ];

    choices.forEach(([label, key]) => {
      const b = document.createElement("button");
      b.textContent = label;

      b.addEventListener("click", () => {
        const lines = {
          distinto:
            "«Entonces hoy cuenta como un comienzo», responde. La frase te acompaña más tiempo del que esperabas.",

          recuerdo:
            "«Yo también me acuerdo», dice. No pregunta cuál de todas las veces tienes en mente.",

          preguntar:
            "La otra persona elige chocolate. Dice que es una apuesta segura, aunque nunca ha sido muy buena siguiendo las reglas."
        };

        state.answers.push(lines[key]);
        state.connection += key === "recuerdo" ? 2 : 1;
        state.conversations++;

        $("#dialogText").textContent = lines[key];
        $("#dialogChoices").innerHTML = "";

        const next = document.createElement("button");
        next.textContent = "Salir de la heladería →";

        next.addEventListener("click", () => {
          $("#iceDialog").hidden = true;
          go("walk");
        });

        $("#dialogChoices").append(next);
        updateUI();
      });

      $("#dialogChoices").append(b);
    });

    $("#iceDialog").hidden = false;
    updateUI();
  }

  /* NAVEGACIÓN INICIAL */

  $("#beginButton").addEventListener("click", () =>
    openModal(
      "Antes de entrar",
      "Hay días que parecen insignificantes mientras suceden. Solo después entendemos que estábamos viviendo algo a lo que querríamos regresar. El libro no pregunta tu nombre. Solo registra que estuviste aquí.",
      [["Entrar al museo", "gallery"]],
      "LIBRO DE VISITANTES · PÁGINA 014"
    )
  );

  $("#guestbook").addEventListener("click", () =>
    $("#beginButton").click()
  );

  $("#guestbook").addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      $("#beginButton").click();
    }
  });

  $("#doorIcecream").addEventListener("click", () =>
    go("icecream")
  );

  $$(".exhibit").forEach(b =>
    b.addEventListener("click", () => addObject(b.dataset.object))
  );

  $$(".flavor").forEach(b =>
    b.addEventListener("click", () => chooseFlavor(b.dataset.flavor))
  );

  $$(".street-object").forEach(b =>
    b.addEventListener("click", () => addObject(b.dataset.object))
  );

  /* DECISIÓN DURANTE EL RECORRIDO */

  $$("#walkChoice button").forEach(b =>
    b.addEventListener("click", () => {
      const line =
        b.dataset.choice === "silence"
          ? "No llenaste el silencio. Ahora no sabes si fue cuidado o miedo."
          : "Preguntaste. La respuesta fue sencilla, aunque no logras recordar las palabras exactas.";

      state.answers.push(line);

      state.connection +=
        b.dataset.choice === "question" ? 1 : 0;

      $("#walkChoice").innerHTML =
        `<p class="eyebrow">EL RECUERDO CAMBIA</p>
        <p>${line}</p>
        <button id="toLast">Continuar hacia el final →</button>`;

      $("#toLast").addEventListener("click", () => go("last"));

      updateUI();
    })
  );

  /* DESENLACES */

  $$(".ending-choices button").forEach(b =>
    b.addEventListener("click", () => {
      state.ending = b.dataset.ending;

      state.answers.push(
        ({
          keep: "Elegiste conservarlo sin corregir sus bordes.",
          rewrite: "Elegiste imaginar otra posibilidad para el final.",
          release: "Elegiste permitir que el recuerdo cambie con el tiempo."
        })[state.ending]
      );

      const reflections = {
        keep:
          "Conservar no significa detener el tiempo. Significa aceptar que hubo un instante que mereció un lugar, incluso si ya no puedes volver a él.",

        rewrite:
          "La memoria también inventa caminos. Tal vez no cambiaste lo que ocurrió; cambiaste la manera de acercarte a ello.",

        release:
          "Dejar ir no borra lo vivido. A veces, recordar es permitir que las cosas encuentren otra forma de quedarse."
      };

      $("#finalReflection").textContent =
        reflections[state.ending];

      renderWall();
      go("final");
    })
  );

  /* CONSTRUCCIÓN DE LA GALERÍA FINAL */

  function renderWall() {
    const cards = [
      ...(state.flavor
        ? [{
            title: `Una bola de ${state.flavor.toLowerCase()}`,
            note: "LA PAUSA · 17:18"
          }]
        : []),

      ...state.objects.map(id => ({
        title: descriptions[id][0],
        note: "PIEZA RECUPERADA"
      })),

      ...state.answers.map((a, i) => ({
        title: [
          "Una conversación",
          "Una decisión",
          "Una última nota"
        ][i % 3],
        note: a
      }))
    ];

    const defaults = [
      { title: "La fotografía", note: "UN DÍA SIN FECHA" },
      { title: "Dos entradas", note: "DOS ASIENTOS JUNTOS" },
      { title: "Una calle", note: "EL CAMINO DE REGRESO" }
    ];

    const chosen = cards.length ? cards : defaults;

    $("#memoryWall").innerHTML = chosen.map((c, i) =>
      `<article class="memory-card" style="--tilt:${
        [-4,3,-2,5,-3,2][i % 6]
      }deg">
        <div class="memory-art"></div>
        <h4>${escapeHTML(c.title)}</h4>
        <p>${escapeHTML(c.note.slice(0,72))}</p>
      </article>`
    ).join("");
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);
  }

  /* REINICIAR */

  $("#restartButton").addEventListener("click", () => {
    state.scene = "entry";
    state.visited = ["entry"];
    state.objects = [];
    state.flavor = null;
    state.answers = [];
    state.ending = null;
    state.connection = 0;
    state.conversations = 0;

    try {
      localStorage.removeItem("archivo014");
    } catch(e) {}

    $$(".flavor").forEach(b =>
      b.classList.remove("selected")
    );

    $(".companion-silhouette").classList.remove("visible");
    $("#iceDialog").hidden = true;

    go("entry");
  });

  /* EXPORTAR INVENTARIO */

  $("#exportButton").addEventListener("click", () => {
    const text = [
      "ARCHIVO 014 — INVENTARIO DE UN RECUERDO",
      "",
      `Helado: ${state.flavor || "No elegido"}`,
      "",
      "Piezas:",
      ...state.objects.map(id =>
        `- ${descriptions[id][0]}: ${descriptions[id][1]}`
      ),
      "",
      "Respuestas:",
      ...state.answers.map(a => `- ${a}`),
      "",
      `Desenlace: ${state.ending || "Sin elegir"}`
    ].join("\n");

    const blob = new Blob([text], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "mi-inventario-archivo-014.txt";
    a.click();

    URL.revokeObjectURL(url);
  });

  /* MAPA Y CUADERNO */

  $("#modalClose").addEventListener("click", closeModal);

  $("#modalBackdrop").addEventListener("click", e => {
    if (e.target.id === "modalBackdrop") closeModal();
  });

  $("#mapButton").addEventListener("click", () =>
    $("#mapPanel").hidden = false
  );

  $("#journalButton").addEventListener("click", () =>
    $("#journalPanel").hidden = false
  );

  $$("[data-close]").forEach(b =>
    b.addEventListener("click", () =>
      $("#" + b.dataset.close).hidden = true
    )
  );

  $$(".map-list li").forEach(li =>
    li.addEventListener("click", () => {
      const target = li.dataset.go;

      if (
        target === "entry" ||
        state.visited.includes(target) ||
        target === "gallery" && state.visited.includes("entry")
      ) {
        go(target);
        $("#mapPanel").hidden = true;
      } else {
        openModal(
          "Sala todavía cerrada",
          "Este espacio todavía no forma parte de tu recorrido. Sigue la secuencia de puertas y fotografías para encontrarlo."
        );
      }
    })
  );

  /* PARALLAX */

  if (
    matchMedia("(hover:hover) and (pointer:fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.addEventListener("pointermove", e => {
      const x = (e.clientX / innerWidth - .5) * 2;
      const y = (e.clientY / innerHeight - .5) * 2;

      $$(".parallax").forEach(el => {
        const d = Number(el.dataset.depth || .05);

        el.style.transform =
          `translate3d(${x*d*18}px,${y*d*12}px,0)`;
      });
    });
  }

  /* RECUPERAR PROGRESO */

  restore();

  const restoredScene = state.scene;
  state.resumeScene = restoredScene;
  state.scene = "entry";

  go("entry");

  if (
    restoredScene !== "entry" &&
    (state.objects.length || state.flavor || state.answers.length)
  ) {
    const resume = document.createElement("button");

    resume.className = "resume-note";
    resume.textContent = "Continuar mi visita ↗";

    resume.style.cssText =
      "position:fixed;z-index:35;right:5vw;bottom:65px;background:#d6c8aa;color:#252a26;border:0;padding:11px 14px;font:9px monospace;cursor:pointer";

    resume.addEventListener("click", () => {
      resume.remove();
      go(restoredScene);
    });

    document.body.append(resume);
  }

})();
