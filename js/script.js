//  Clínica MediCare – Sistema de Reserva de Citas
  
// Arreglo donde se guardan las citas
let citas = [];
 
// Horarios base de la clinica
const HORARIOS_BASE = [
    "08:00", "09:00", "10:00", "11:00",
    "13:00", "14:00", "15:00", "16:00", "17:00"
];
 
// 1. INICIALIZACION
$(document).ready(function () {
 
    // Iniciar animaciones AOS
    AOS.init({ once: true });
 
    // Iniciar Flatpickr en el campo de fecha
    flatpickr("#fecha", {
        locale: "es",
        minDate: "today",
        dateFormat: "d/m/Y",
        disableMobile: true,
        disable: [
            function (date) {
                // Deshabilitar sabados (6) y domingos (0)
                return date.getDay() === 0 || date.getDay() === 6;
            }
        ],
        onChange: function (selectedDates, dateStr) {
            mostrarHorarios(dateStr);
            $("#hora-seleccionada").val("");
        }
    });
 
    // Evento click en boton Confirmar
    $("#btnReservar").on("click", function () {
        reservarCita();
    });
});
 
 
// 2. MOSTRAR HORARIOS DISPONIBLES
function mostrarHorarios(fecha) {
    const $contenedor = $("#contenedor-horarios");
    $contenedor.empty();
 
    // Horas ya ocupadas para esa fecha
    const horasOcupadas = citas
        .filter(c => c.fecha === fecha)
        .map(c => c.hora);
 
    HORARIOS_BASE.forEach(function (hora) {
        const ocupado = horasOcupadas.includes(hora);
        const clases  = "horario-btn" + (ocupado ? " ocupado" : "");
        const btn = $(`<button class="${clases}" data-hora="${hora}">${hora}</button>`);
 
        if (!ocupado) {
            btn.on("click", function () {
                $(".horario-btn").removeClass("activo");
                $(this).addClass("activo");
                $("#hora-seleccionada").val(hora);
            });
        }
 
        $contenedor.append(btn);
    });
}
 
 
// 3. RESERVAR CITA
function reservarCita() {
    const nombre   = $("#nombre").val().trim();
    const correo   = $("#correo").val().trim();
    const fecha    = $("#fecha").val().trim();
    const servicio = $("#servicio").val();
    const hora     = $("#hora-seleccionada").val();
 
    // Validacion de campos vacios
    if (!nombre || !correo || !fecha || !servicio || !hora) {
        Swal.fire({
            icon: "warning",
            title: "Campos incompletos",
            text: "Por favor complete todos los campos y seleccione un horario.",
            confirmButtonColor: "#1a6b5a"
        });
        return;
    }
 
    // Validacion de correo
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexCorreo.test(correo)) {
        Swal.fire({
            icon: "error",
            title: "Correo invalido",
            text: "Ingrese un correo electronico valido.",
            confirmButtonColor: "#1a6b5a"
        });
        return;
    }
 
    // Crear objeto cita
    const nuevaCita = {
        id:       Date.now(),
        nombre:   nombre,
        correo:   correo,
        fecha:    fecha,
        hora:     hora,
        servicio: servicio
    };
 
    // Guardar en arreglo
    citas.push(nuevaCita);
 
    // Mostrar en pantalla
    mostrarCita(nuevaCita);
 
    // Confirmacion con SweetAlert2
    Swal.fire({
        icon: "success",
        title: "Cita confirmada",
        html: `
            <p><b>${nombre}</b></p>
            <p>Fecha: ${fecha} | Hora: ${hora}</p>
            <p>Servicio: ${servicio}</p>
            <p style="margin-top:10px; font-size:.88rem; color:#6b7d78;">
                Confirmacion enviada a <b>${correo}</b>
            </p>
        `,
        confirmButtonColor: "#1a6b5a",
        confirmButtonText: "Aceptar"
    });
 
    // Limpiar formulario
    limpiarFormulario();
}
 
 
// 4. MOSTRAR CITA EN LA LISTA
function mostrarCita(cita) {
    $(".empty-state").remove();
 
    const html = `
        <div class="cita-card" id="cita-${cita.id}">
            <div class="cita-info">
                <strong>${cita.nombre}</strong>
                <p>Fecha: ${cita.fecha} &nbsp; Hora: ${cita.hora}</p>
                <p>Correo: ${cita.correo}</p>
                <span class="badge">${cita.servicio}</span>
            </div>
            <button class="btn-eliminar" onclick="eliminarCita(${cita.id})">
                Eliminar
            </button>
        </div>
    `;
 
    $("#lista-citas").prepend(html);
}
 
 
// 5. ELIMINAR CITA
function eliminarCita(id) {
    Swal.fire({
        title: "Eliminar cita?",
        text: "Esta accion no se puede deshacer.",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#c0392b",
        cancelButtonColor:  "#1a6b5a",
        confirmButtonText:  "Si, eliminar",
        cancelButtonText:   "Cancelar"
    }).then(function (result) {
        if (result.isConfirmed) {
 
            // Eliminar del arreglo
            citas = citas.filter(c => c.id !== id);
 
            // Eliminar del DOM con animacion
            $(`#cita-${id}`)
                .animate({ opacity: 0 }, 300, function () {
                    $(this).slideUp(200, function () {
                        $(this).remove();
 
                        // Si no quedan citas mostrar estado vacio
                        if (citas.length === 0) {
                            $("#lista-citas").html(`
                                <div class="empty-state">
                                    <p>Aun no hay citas registradas.</p>
                                </div>
                            `);
                        }
 
                        // Actualizar horarios si la fecha sigue seleccionada
                        const fechaActual = $("#fecha").val();
                        if (fechaActual) mostrarHorarios(fechaActual);
                    });
                });
 
            Swal.fire({
                icon: "success",
                title: "Cita eliminada",
                toast: true,
                position: "top-end",
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true
            });
        }
    });
}
 
 
// 6. LIMPIAR FORMULARIO
function limpiarFormulario() {
    $("#nombre").val("");
    $("#correo").val("");
    $("#servicio").val("");
    $("#hora-seleccionada").val("");
    $("#contenedor-horarios").html(
        "<p class='horarios-placeholder'>Seleccione primero una fecha.</p>"
    );
    document.querySelector("#fecha")._flatpickr.clear();
}