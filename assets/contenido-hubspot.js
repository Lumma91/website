/* HubSpot · landing /contenido
   Cuenta: sonia@lummacreative.com
   Único sitio con el portal y el formulario de esta landing.
   /conversacion sigue en assets/contact-form.js. No copies esos IDs aquí.

   portalId y formGuid son los de esa cuenta. El formulario ya está
   publicado. Si formGuid dejara de ser un GUID, esta página no envía.

   Campos que ese formulario tiene que incluir (contacto, objectTypeId 0-1).
   El nombre interno es el que viaja. En los desplegables, el valor interno
   de cada opción tiene que ser idéntico al texto, incluido el guion.

   Estándar (no crear la propiedad; añadir el campo al formulario):
     firstname   Nombre              texto de una línea
     email       Email               email
     phone       WhatsApp            teléfono
     company     Nombre del negocio  texto de una línea
     website     Web o Instagram     URL. Un @usuario se manda como
                 https://instagram.com/usuario. Si el texto no es una
                 URL, no va en website: queda solo dentro de message.

   Crear solo si no existe ya:
     message     texto largo. Muchos portales ya lo tienen como
                 el campo Message de los formularios de contacto.

   Crear (propiedades personalizadas) y añadirlas al formulario,
   las de campaña como campos ocultos:
     tipo_de_negocio        desplegable
       Salud o clínica
       Belleza o bienestar
       Legal, finanzas o seguros
       Bienes raíces
       Hogar, oficios o reformas
       Restaurante u hospitalidad
       Educación o coaching
       Otro servicio
     presupuesto_mensual    desplegable
       Menos de USD 1,500 al mes
       USD 1,500 - 2,500 al mes
       USD 2,500 - 4,000 al mes
       Más de USD 4,000 al mes
       Prefiero decirlo en la llamada
     plazo                  desplegable
       Este mes
       En las próximas 4 a 6 semanas
       Más adelante
     utm_source             texto de una línea
     utm_medium             texto de una línea
     utm_campaign           texto de una línea
     utm_content            texto de una línea
     utm_term               texto de una línea
     fbclid                 texto de una línea

   fbp y fbc no son campos: van dentro de message y a la Conversions API.
   Si HubSpot rechaza un nombre, el envío se repite solo con firstname,
   email, phone y message, y ese message lleva el resto escrito. */
window.LUMMA_CONTENIDO_HUBSPOT = {
  portalId: "245799888",
  formGuid: "2cac5110-ec94-4447-bac8-ff7cd2685b0b"
};
