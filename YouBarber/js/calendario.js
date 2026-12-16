(function () {
    "use strict";

    const fechaActual = new Date();
    const anioActual = fechaActual.getFullYear();
    const mesActual = fechaActual.getMonth();
    const diaActual = fechaActual.getDate();

    const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio",
        "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const DIAS_SEMANA = [["Lun", "Lunes"], ["Mar", "Martes"], ["Mié", "Miércoles"],
        ["Jue", "Jueves"], ["Vie", "Viernes"], ["Sáb", "Sábado"], ["Dom", "Domingo"]];

    const ANIO_MIN = anioActual - 1;
    const ANIO_MAX = anioActual + 2;
    const UMBRAL_POCAS = 3;

    const ESTADOS = {
        disponible: { clase: "estado-disponible", nombre: "Disponible" },
        pocas: { clase: "estado-pocas", nombre: "Pocas horas" },
        completo: { clase: "estado-completo", nombre: "Completo" },
        nodisponible: { clase: "estado-nodisponible", nombre: "No disponible" }
    };

    let anioVisible = anioActual;
    let mesVisible = mesActual;
    let fechaSeleccionada = null;
    let horaSeleccionada = null;

    const titulo = document.getElementById("calendario-titulo");
    const filaSemana = document.getElementById("calendario-semana");
    const cuerpo = document.getElementById("calendario-cuerpo");
    const selectMes = document.getElementById("select-mes");
    const selectAnio = document.getElementById("select-anio");
    const btnAnterior = document.getElementById("btn-anterior");
    const btnSiguiente = document.getElementById("btn-siguiente");
    const btnHoy = document.getElementById("btn-hoy");
    const aviso = document.getElementById("aviso-calendario");
    const campoFecha = document.getElementById("fechaReserva");
    const campoFechaISO = document.getElementById("fecha");
    const campoHora = document.getElementById("hora");
    const panelHoras = document.getElementById("horas");
    const resumenDia = document.getElementById("resumen-dia");

    //FECHAS
    function dosDigitos(n) {
        return String(n).padStart(2, "0");
    }

    function aISO(anio, mes, dia) {
        return anio + "-" + dosDigitos(mes + 1) + "-" + dosDigitos(dia);
    }

    function desdeISO(iso) {
        const partes = iso.split("-").map(Number);
        return { anio: partes[0], mes: partes[1] - 1, dia: partes[2] };
    }

    function capitalizar(texto) {
        return texto.charAt(0).toUpperCase() + texto.slice(1);
    }

    function formatoLargo(iso) {
        const f = desdeISO(iso);
        return dosDigitos(f.dia) + " de " + MESES[f.mes] + " de " + f.anio;
    }

    //Dia 0 de un mes = Ultimo día del mes anterior.
    function ultimoDiaDelMes(anio, mes) {
        return new Date(anio, mes + 1, 0).getDate();
    }

    //Devuelve el número de dias antes del día 1. Primera semana del mes
    function calcularHuecosIniciales(anio, mes) {
        const diaSem = new Date(anio, mes, 1).getDay();
        if (diaSem === 0) {
            return 6;
        }
        return diaSem - 1;
    }

    const hoyISO = aISO(anioActual, mesActual, diaActual);

    //Agrupa todas las reservas del mismo día
    const reservasPorDia = {};
    RESERVAS.forEach(function (r) {
        if (!reservasPorDia[r.fecha]) { reservasPorDia[r.fecha] = []; }
        reservasPorDia[r.fecha].push(r.hora);
    });

    // Estado de cada hora de un día: "libre" u "ocupada".
    function horasDelDia(iso) {
        const ocupadas = reservasPorDia[iso] || [];
        return HORAS.map(function (hora) {
            const estado = ocupadas.indexOf(hora) !== -1 ? "ocupada" : "libre";
            return { hora: hora, estado: estado };
        });
    }

    //Indica el estado de cada día
    function calcularEstado(iso) {
        const f = desdeISO(iso);
        const fechaTexto = formatoLargo(iso);
        const diaSemana = new Date(f.anio, f.mes, f.dia).getDay();   // 0 = domingo
        let motivo = null;                         // [texto visible, frase del mensaje]

        if (iso < hoyISO) {
            motivo = ["No disponible", "es una fecha pasada"];
        } else if (FESTIVOS.indexOf(iso) !== -1) {
            motivo = ["Cerrado", "es festivo"];
        } else if (DIAS_CERRADOS.indexOf(iso) !== -1) {
            motivo = ["Cerrado", "la barbería está cerrada ese día"];
        } else if (DIAS_ABIERTO.indexOf(diaSemana) === -1) {
            motivo = ["Cerrado", "la barbería solo abre de jueves a sábado"];
        }

        const horas = horasDelDia(iso);

        let estado, textoVisible, libres = 0, reservable = false, detalle;
        if (motivo) {
            estado = "nodisponible";
            textoVisible = motivo[0];
            detalle = motivo[0].toLowerCase() + ", " + motivo[1];
        } else {
            libres = horas.filter(function (x) { return x.estado === "libre"; }).length;
            if (libres === 0) {
                estado = "completo";
                textoVisible = "Completo";
                detalle = "completo, todas las horas están reservadas";
                motivo = ["", "todas las citas de ese día están reservadas"];
            } else if (libres <= UMBRAL_POCAS) {
                estado = "pocas";
                textoVisible = "! " + libres;
                detalle = "pocas horas, quedan " + libres + " libres";
                reservable = true;
            } else {
                estado = "disponible";
                textoVisible = "✓ " + libres;
                detalle = "disponible, quedan " + libres + " horas libres";
                reservable = true;
            }
        }

        return {
            iso: iso,
            estado: estado,
            texto: textoVisible,
            libres: libres,
            reservable: reservable,
            motivo: motivo ? motivo[1] : "",
            etiqueta: fechaTexto + (iso === hoyISO ? " (hoy)" : "") + ": " + detalle
        };
    }

    function crearDia(anio, mes, dia) {
        const info = calcularEstado(aISO(anio, mes, dia));
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "dia";
        boton.classList.add(ESTADOS[info.estado].clase);
        if (info.iso === hoyISO) { boton.classList.add("dia-hoy"); }
        boton.dataset.fecha = info.iso;
        boton.dataset.reservable = String(info.reservable);
        if (info.reservable) { boton.setAttribute("aria-pressed", "false"); }
        else { boton.setAttribute("aria-disabled", "true"); }
        boton.setAttribute("aria-label", info.etiqueta);
        boton.title = info.etiqueta;

        const numero = document.createElement("span");
        numero.className = "dia-num";
        numero.textContent = dia;
        const indicacion = document.createElement("span");
        indicacion.className = "dia-info";
        indicacion.textContent = info.texto;
        boton.append(numero, indicacion);
        return boton;
    }

    //Añade los ultimos dias del mes anterior y los primeros del mes siguiente en principio y fin del calendario
    function crearDiaFuera(numero) {
        const celda = document.createElement("td");
        const relleno = document.createElement("span");
        relleno.className = "fuera-mes";
        relleno.setAttribute("aria-hidden", "true");
        relleno.textContent = numero;
        celda.appendChild(relleno);
        return celda;
    }

    function pintarCalendario() {
        titulo.textContent = capitalizar(MESES[mesVisible]) + " " + anioVisible;
        selectMes.value = mesVisible;
        selectAnio.value = anioVisible;
        btnAnterior.disabled = (anioVisible === ANIO_MIN && mesVisible === 0);
        btnSiguiente.disabled = (anioVisible === ANIO_MAX && mesVisible === 11);

        const huecosIniciales = calcularHuecosIniciales(anioVisible, mesVisible);
        const diasMesAnterior = ultimoDiaDelMes(anioVisible, mesVisible - 1);
        const diasDelMes = ultimoDiaDelMes(anioVisible, mesVisible);
        const filas = Math.ceil((huecosIniciales + diasDelMes) / 7);

        cuerpo.replaceChildren();
        let dia = 1 - huecosIniciales;
        for (let f = 0; f < filas; f++) {
            const tr = document.createElement("tr");
            for (let c = 0; c < 7; c++, dia++) {
                if (dia < 1) {
                    tr.appendChild(crearDiaFuera(diasMesAnterior + dia));
                } else if (dia > diasDelMes) {
                    tr.appendChild(crearDiaFuera(dia - diasDelMes));
                } else {
                    const td = document.createElement("td");
                    td.appendChild(crearDia(anioVisible, mesVisible, dia));
                    tr.appendChild(td);
                }
            }
            cuerpo.appendChild(tr);
        }
        marcarSeleccion();
    }

    function pintarCabecera() {
        DIAS_SEMANA.forEach(function (d) {
            const th = document.createElement("th");
            th.scope = "col";
            th.className = "dia-semana";
            th.abbr = d[1];
            th.textContent = d[0];
            filaSemana.appendChild(th);
        });
    }

    function marcarSeleccion() {
        const previo = cuerpo.querySelector(".dia-seleccionado");
        if (previo) {
            previo.classList.remove("dia-seleccionado");
            previo.setAttribute("aria-pressed", "false");
        }
        if (fechaSeleccionada) {
            const actual = cuerpo.querySelector('[data-fecha="' + fechaSeleccionada + '"]');
            if (actual) {
                actual.classList.add("dia-seleccionado");
                actual.setAttribute("aria-pressed", "true");
            }
        }
    }

    //Navegación
    function irA(anio, mes) {
        const f = new Date(anio, mes, 1);          // Date corrige mes -1 -> dic del año anterior, y 12 -> ene siguiente
        const a = f.getFullYear();
        if (a < ANIO_MIN || a > ANIO_MAX) { return; }
        anioVisible = a;
        mesVisible = f.getMonth();
        pintarCalendario();
    }

    function iniciarControles() {
        MESES.forEach(function (nombre, i) {
            selectMes.add(new Option(capitalizar(nombre), i));
        });
        for (let a = ANIO_MIN; a <= ANIO_MAX; a++) {
            selectAnio.add(new Option(a, a));
        }
        btnAnterior.addEventListener("click", function () { irA(anioVisible, mesVisible - 1); });
        btnSiguiente.addEventListener("click", function () { irA(anioVisible, mesVisible + 1); });
        btnHoy.addEventListener("click", function () { irA(anioActual, mesActual); });
        selectMes.addEventListener("change", function () { irA(anioVisible, Number(selectMes.value)); });
        selectAnio.addEventListener("change", function () { irA(Number(selectAnio.value), mesVisible); });
    }

    function mostrarAviso(texto) { aviso.textContent = texto; }

    //Horas del día seleccionado
    function pintarHoras(iso) {
        const horas = horasDelDia(iso);
        const libres = horas.filter(function (x) { return x.estado === "libre"; }).length;
        const ocupadas = horas.filter(function (x) { return x.estado === "ocupada"; }).length;
        resumenDia.textContent = formatoLargo(iso) + ": " + libres + " horas libres y " + ocupadas + " ya reservadas.";

        panelHoras.replaceChildren();
        horas.forEach(function (x) {
            const col = document.createElement("div");
            col.className = "col d-grid";
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = x.hora;
            if (x.estado === "libre") {
                b.className = "btn btn-outline-primary";
                b.dataset.hora = x.hora;
                b.setAttribute("aria-pressed", "false");
            } else {
                b.className = "btn btn-outline-dark text-decoration-line-through";
                b.disabled = true;
                b.title = "Ya reservada";
            }
            col.appendChild(b);
            panelHoras.appendChild(col);
        });
    }

    function seleccionarHora(boton) {
        const previo = panelHoras.querySelector(".btn-primary");
        if (previo) {
            previo.classList.replace("btn-primary", "btn-outline-primary");
            previo.setAttribute("aria-pressed", "false");
        }
        boton.classList.replace("btn-outline-primary", "btn-primary");
        boton.setAttribute("aria-pressed", "true");
        horaSeleccionada = boton.dataset.hora;
        campoHora.value = horaSeleccionada;
    }

    function seleccionarDia(iso) {
        const info = calcularEstado(iso);
        if (!info.reservable) {
            mostrarAviso("No se puede reservar el " + formatoLargo(iso) + ": " + info.motivo + ".");
            return false;
        }
        fechaSeleccionada = iso;
        horaSeleccionada = null;
        campoHora.value = "";
        marcarSeleccion();
        mostrarAviso("");
        console.log("Día seleccionado: " + formatoLargo(iso));
        campoFecha.value = formatoLargo(iso);
        campoFechaISO.value = iso;
        pintarHoras(iso);
        return true;
    }

    panelHoras.addEventListener("click", function (e) {
        const boton = e.target.closest("button[data-hora]");
        if (boton) { seleccionarHora(boton); }
    });

    pintarCabecera();
    iniciarControles();
    pintarCalendario();

    window.Calendario = {
        seleccionarDia: seleccionarDia,
        calcularEstado: calcularEstado,
        irA: irA,
        ultimoDiaDelMes: ultimoDiaDelMes
    };
})();