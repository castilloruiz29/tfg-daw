(function () {
    "use strict";

    const tabla = document.getElementById("tabla-calendario");
    let diaResaltado = null;

    //CLICK: Selecciona el día
    tabla.addEventListener("click", function (event) {
        const boton = event.target.closest("button.dia");

        if (!boton || !tabla.contains(boton)) { return; }

        //Elimina el resaltado anterior
        if (diaResaltado) {
            diaResaltado.classList.remove("dia-resaltado");
            diaResaltado = null;
        }

        //Comprueba si el día se puede reservar y lo selecciona
        window.Calendario.seleccionarDia(boton.dataset.fecha);
    });

    //MOUSEOVER: Resalta el día al pasar el ratón
    tabla.addEventListener("mouseover", function (event) {
        const boton = event.target.closest("button.dia");

        if (boton === diaResaltado) { return; }

        if (diaResaltado) {
            diaResaltado.classList.remove("dia-resaltado");
            diaResaltado = null;
        }

        if (boton && tabla.contains(boton) &&
            boton.dataset.reservable === "true" &&
            !boton.classList.contains("dia-seleccionado")) {
            boton.classList.add("dia-resaltado");
            diaResaltado = boton;
        }
    });

    //MOUSEOUT: Quita el resaltado al salir de la tabla
    tabla.addEventListener("mouseout", function (event) {
        if (!tabla.contains(event.relatedTarget) && diaResaltado) {
            diaResaltado.classList.remove("dia-resaltado");
            diaResaltado = null;
        }
    });

})();