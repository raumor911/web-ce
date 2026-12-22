<?php
header("Content-Type: application/json; charset=UTF-8");

/** Respuesta JSON y fin de la ejecución. */
function shells_responder($status, $data) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Texto plano de una línea: sin etiquetas ni saltos, con tope de longitud. */
function shells_texto($valor, $max = 200) {
    if (is_array($valor) || is_object($valor)) return '';
    $valor = strip_tags((string) $valor);
    $valor = preg_replace('/[\x00-\x1f\x7f]+/u', ' ', $valor);
    $valor = trim($valor);
    return function_exists('mb_substr') ? mb_substr($valor, 0, $max) : substr($valor, 0, $max);
}

/** Recibe la solicitud de /soluciones/data-center-shells/: valida, envía el correo y responde con un folio. */
function shells_recibir($d) {
    // Honeypot: se responde como éxito sin enviar nada.
    if (!empty($d['website'])) {
        shells_responder(200, ["success" => true, "folio" => "SH-RECIBIDO", "message" => "Solicitud recibida."]);
    }

    $proyecto = is_array($d['proyecto'] ?? null) ? $d['proyecto'] : [];
    $contacto = is_array($d['contacto'] ?? null) ? $d['contacto'] : [];
    $ruta     = is_array($d['enrutamiento'] ?? null) ? $d['enrutamiento'] : [];
    $priv     = is_array($d['privacidad'] ?? null) ? $d['privacidad'] : [];

    $id      = (string) ($d['solicitud_id'] ?? '');
    $nombre  = shells_texto($contacto['nombre'] ?? '');
    $empresa = shells_texto($contacto['empresa'] ?? '');
    $correo  = shells_texto($contacto['correo'] ?? '', 254);

    $errores = [];
    if (!preg_match('/^[a-f0-9]{32}$/', $id)) $errores['solicitud_id'] = 'Identificador de solicitud no válido.';
    if ($nombre === '') $errores['nombre'] = 'Escribe tu nombre.';
    if ($empresa === '') $errores['empresa'] = 'Escribe el nombre de tu empresa.';
    if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) $errores['correo'] = 'Escribe un correo de trabajo válido.';
    if (empty($priv['aceptado'])) $errores['privacidad'] = 'Confirma que leíste el aviso de privacidad para enviar tu solicitud.';
    if (empty($proyecto['perfil'])) $errores['perfil'] = 'Elige el perfil del proyecto.';
    if (empty($proyecto['motivo'])) $errores['motivo'] = 'Elige qué necesitas.';
    if ($errores) shells_responder(422, ["success" => false, "errors" => $errores]);

    // Folio determinista por solicitud_id: un reintento devuelve el mismo folio y no reenvía el correo.
    $folio  = 'SH-' . date('Ymd') . '-' . strtoupper(substr(hash('sha256', $id), 0, 6));
    $marca  = sys_get_temp_dir() . '/ce-shells-' . $id;
    if (file_exists($marca)) {
        $previo = trim((string) @file_get_contents($marca));
        shells_responder(200, ["success" => true, "folio" => $previo !== '' ? $previo : $folio, "message" => "Solicitud ya registrada."]);
    }

    $linea = function ($etiqueta, $valor) {
        if (is_array($valor)) $valor = implode(', ', array_map('shells_texto', $valor));
        else $valor = shells_texto($valor, 1000);
        return $valor === '' ? '' : $etiqueta . ': ' . $valor . "\n";
    };

    $cuerpo  = "Nueva solicitud desde la landing de shells para data center\n";
    $cuerpo .= "Folio: $folio\n";
    $cuerpo .= $linea('Cola efectiva', $ruta['cola'] ?? '') . $linea('Cola propuesta', $ruta['cola_propuesta'] ?? '');
    $cuerpo .= $linea('Pendiente de completar', $ruta['completar'] ?? '');
    $cuerpo .= "\n-- Contacto --\n";
    $cuerpo .= $linea('Nombre', $nombre) . $linea('Empresa', $empresa) . $linea('Correo', $correo);
    $cuerpo .= $linea('Cargo o área', $contacto['cargo'] ?? '') . $linea('Medio preferido', $contacto['medio_preferido'] ?? '');
    $cuerpo .= $linea('Teléfono', $contacto['telefono'] ?? '');
    $cuerpo .= "\n-- Proyecto --\n";
    foreach ($proyecto as $clave => $valor) {
        $cuerpo .= $linea(shells_texto($clave, 40), $valor);
    }
    $cuerpo .= "\n-- Origen --\n";
    $atrib = is_array($d['atribucion'] ?? null) ? $d['atribucion'] : [];
    foreach ($atrib as $clave => $valor) {
        $cuerpo .= $linea(shells_texto($clave, 40), $valor);
    }
    $cuerpo .= $linea('Aviso de privacidad', $priv['version'] ?? '') . $linea('Aceptado el', $priv['fecha'] ?? '');

    $asunto  = '=?UTF-8?B?' . base64_encode("Solicitud shells data center $folio - $nombre") . '?=';
    $headers = "From: Creativos Espacios <no-reply@creativosespacios.mx>\r\n";
    $headers .= "Reply-To: $correo\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();

    if (@mail("ventas@creativosespacios.mx", $asunto, $cuerpo, $headers)) {
        @file_put_contents($marca, $folio);
        shells_responder(201, ["success" => true, "folio" => $folio, "message" => "Solicitud recibida."]);
    }
    shells_responder(500, ["success" => false, "message" => "No pudimos registrar la solicitud."]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Obtener datos desde $_POST (x-www-form-urlencoded) o respaldo desde JSON raw
    $raw_input = file_get_contents('php://input');
    $json_data = json_decode($raw_input, true);

    // --- SOLICITUDES DEL FORMULARIO DE SHELLS (contrato shells-v1, JSON) ---
    if (is_array($json_data) && ($json_data['version'] ?? '') === 'shells-v1') {
        shells_recibir($json_data);
        exit;
    }

    $nombre  = isset($_POST['nombre'])  ? $_POST['nombre']  : ($json_data['nombre'] ?? '');
    $empresa = isset($_POST['empresa']) ? $_POST['empresa'] : ($json_data['empresa'] ?? '');
    $email   = isset($_POST['email'])   ? $_POST['email']   : ($json_data['email'] ?? '');
    $interes = isset($_POST['interes']) ? $_POST['interes'] : ($json_data['interes'] ?? 'Venta / Renta de Contenedores');
    $mensaje = isset($_POST['mensaje']) ? $_POST['mensaje'] : ($json_data['mensaje'] ?? '');
    $website = isset($_POST['website']) ? $_POST['website'] : ($json_data['website'] ?? '');

    // Sanitización
    $nombre  = trim($nombre);
    $empresa = trim($empresa);
    $email   = trim($email);
    $interes = trim($interes);
    $mensaje = trim($mensaje);

    // --- VALIDACIÓN HONEYPOT ANTI-SPAM ---
    if (!empty($website)) {
        http_response_code(200);
        echo json_encode([
            "success" => true,
            "message" => "Solicitud enviada correctamente. Nos pondremos en contacto a la brevedad."
        ]);
        exit;
    }

    // Validación de campos obligatorios
    if (empty($nombre) || empty($email) || empty($mensaje)) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Por favor, completa los campos obligatorios (Nombre, Email y Mensaje)."
        ]);
        exit;
    }

    // Validar formato de correo
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "El formato del correo electrónico no es válido."
        ]);
        exit;
    }

    // Configuración y envío
    $para = "ventas@creativosespacios.mx";
    $asunto = "Solicitud de Cotización Técnica - " . strip_tags($nombre);

    $body = "Ha recibido una nueva solicitud de cotización desde la web:\n\n";
    $body .= "Nombre: " . strip_tags($nombre) . "\n";
    $body .= "Empresa / Cargo: " . strip_tags($empresa) . "\n";
    $body .= "Email: " . strip_tags($email) . "\n";
    $body .= "Línea de Interés: " . strip_tags($interes) . "\n\n";
    $body .= "Requerimiento Técnico:\n" . strip_tags($mensaje) . "\n";

    $headers = "From: Creativos Espacios <no-reply@creativosespacios.mx>\r\n";
    $headers .= "Reply-To: $email\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();

    if (@mail($para, $asunto, $body, $headers)) {
        http_response_code(200);
        echo json_encode([
            "success" => true,
            "message" => "Solicitud enviada correctamente. Nos pondremos en contacto a la brevedad."
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Ocurrió un error en el servidor al intentar enviar el correo."
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Método no permitido."
    ]);
}
?>