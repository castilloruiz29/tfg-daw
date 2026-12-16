//Horario barbería (10:00 - 13:00 y 16:00 - 18.00)
const HORAS = [
    "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00",
    "16:00", "16:30", "17:00", "17:30", "18:00"
];

// Días de la semana en que abre (Martes - Sábado)
const DIAS_ABIERTO = [2, 3, 4, 5, 6];

// Festivos
const FESTIVOS = [
    "2026-12-25",
    "2027-01-01",
    "2027-01-06",
    "2027-03-26",
    "2027-10-12",
    "2027-11-01",
    "2027-12-06",
    "2027-12-08",
    "2027-12-25",
    "2028-01-01",
    "2028-01-06",
    "2028-03-26",
    "2028-10-12",
    "2028-11-01",
    "2028-12-06",
    "2028-12-08",
    "2028-12-25",
];

// Días cerrados
const DIAS_CERRADOS = [
    "2026-12-24",
    "2027-01-21",
    "2027-01-22",
    "2028-02-25"
];

//Reserva las primeras x horas del día
function reservarHoras(fecha, cantidad) {
    return HORAS.slice(0, cantidad).map(function (hora) {
        return { fecha: fecha, hora: hora };
    });
}

//Reservas de prueba. Con 12 horas el día que reservado al completo
//con + 9 quedan pocas horas
const RESERVAS = [
    // Diciembre 2026
    ...reservarHoras("2026-12-17", 5),
    ...reservarHoras("2026-12-18", 10),
    ...reservarHoras("2026-12-19", 12),
    ...reservarHoras("2026-12-26", 3),
    ...reservarHoras("2026-12-31", 9),
    // Enero 2027
    ...reservarHoras("2027-01-07", 12),
    ...reservarHoras("2027-01-08", 9),
    ...reservarHoras("2027-01-09", 4),
    ...reservarHoras("2027-01-14", 11),
    ...reservarHoras("2027-01-15", 12),
    ...reservarHoras("2027-01-16", 2),
    ...reservarHoras("2027-01-28", 6),
    ...reservarHoras("2027-01-29", 10),
    ...reservarHoras("2027-01-30", 12),
    // Febrero 2027
    ...reservarHoras("2027-02-04", 3),
    ...reservarHoras("2027-02-05", 12),
    ...reservarHoras("2027-02-06", 10),
    ...reservarHoras("2027-02-11", 7),
    ...reservarHoras("2027-02-12", 1),
    // Marzo 2027
    ...reservarHoras("2027-03-04", 5),
    ...reservarHoras("2027-03-05", 12),
    ...reservarHoras("2027-03-06", 9),
    // Febrero 2028
    ...reservarHoras("2028-02-03", 4),
    ...reservarHoras("2028-02-04", 12),
    ...reservarHoras("2028-02-05", 10),
    ...reservarHoras("2028-02-24", 6)
];