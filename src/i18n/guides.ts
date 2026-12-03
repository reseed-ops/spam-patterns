// Junk mail guide, people-search opt-out (incl. the email builder and other
// opt-outs) and the scams guide (src/pages.ts). The builder's client-side
// messages live in public/static/js/optout.js (its own small dictionary).
import type { Dict } from './types.ts';

export const DICT_GUIDES: Dict = {
  // ---- shared by the three guides ----
  'Practical next steps': { es: 'Pasos prácticos', vi: 'Các bước thiết thực' },
  'The limits of opting out': { es: 'Los límites de darse de baja', vi: 'Giới hạn của việc gỡ tên' },

  // ---- /junk-mail ----
  'How to cut down junk mail': { es: 'Cómo reducir el correo basura', vi: 'Cách giảm thư quảng cáo rác' },
  'There is no single switch at the Postal Service that stops junk mail. These are the routes that actually work. Each one covers a different kind of mail, so most people use more than one.': {
    es: 'El Servicio Postal no tiene un solo interruptor que detenga el correo basura. Estas son las vías que de verdad funcionan. Cada una cubre un tipo distinto de correo, así que la mayoría de las personas usa más de una.',
    vi: 'Bưu điện Hoa Kỳ không có một nút bấm duy nhất nào để chặn thư quảng cáo rác. Dưới đây là những cách thực sự hiệu quả. Mỗi cách áp dụng cho một loại thư khác nhau, nên hầu hết mọi người dùng nhiều hơn một cách.',
  },
  'Prescreened credit and insurance offers': {
    es: 'Ofertas preseleccionadas de crédito y seguros',
    vi: 'Lời mời tín dụng và bảo hiểm được sàng lọc trước',
  },
  'These are the “pre-approved” or “you’ve been selected” offers. The official opt-out is <strong>OptOutPrescreen.com</strong>, or call <strong class="nowrap">1-888-5-OPT-OUT</strong> (<span class="nowrap">1-888-567-8688</span>). It is run by the consumer credit bureaus Equifax, Experian, TransUnion and Innovis under the Fair Credit Reporting Act. It is free.': {
    es: 'Son las ofertas “preaprobadas” o de “usted ha sido seleccionado”. La vía oficial para darse de baja es <strong>OptOutPrescreen.com</strong>, o llame al <strong class="nowrap">1-888-5-OPT-OUT</strong> (<span class="nowrap">1-888-567-8688</span>). La administran las agencias de crédito al consumidor Equifax, Experian, TransUnion e Innovis en virtud de la Fair Credit Reporting Act (ley federal de informes de crédito). Es gratis.',
    vi: 'Đây là những lời mời kiểu “đã được duyệt trước” hoặc “bạn đã được chọn”. Cách gỡ tên chính thức là <strong>OptOutPrescreen.com</strong>, hoặc gọi <strong class="nowrap">1-888-5-OPT-OUT</strong> (<span class="nowrap">1-888-567-8688</span>). Dịch vụ này do các công ty báo cáo tín dụng tiêu dùng Equifax, Experian, TransUnion và Innovis vận hành theo Fair Credit Reporting Act (luật liên bang về báo cáo tín dụng). Dịch vụ miễn phí.',
  },
  'An online or phone opt-out lasts 5 years.': {
    es: 'La baja por internet o por teléfono dura 5 años.',
    vi: 'Yêu cầu gỡ qua mạng hoặc qua điện thoại có hiệu lực 5 năm.',
  },
  'A permanent opt-out starts on the website and finishes when you print, sign and mail their form.': {
    es: 'La baja permanente empieza en el sitio web y termina cuando usted imprime, firma y envía por correo el formulario.',
    vi: 'Yêu cầu gỡ vĩnh viễn bắt đầu trên trang web và hoàn tất khi bạn in, ký và gửi qua bưu điện mẫu đơn của họ.',
  },
  'Requests are processed within about 5 days. Offers that were already printed can keep arriving for a few weeks.': {
    es: 'Las solicitudes se procesan en unos 5 días. Las ofertas que ya se imprimieron pueden seguir llegando durante algunas semanas.',
    vi: 'Yêu cầu được xử lý trong khoảng 5 ngày. Những lời mời đã được in sẵn vẫn có thể tiếp tục đến trong vài tuần.',
  },
  '<strong>Type the address yourself.</strong> Look-alike sites exist. The real opt-out is always free; nobody legitimate will charge you for it.': {
    es: '<strong>Escriba la dirección usted mismo.</strong> Existen sitios que imitan al verdadero. La baja real siempre es gratuita; nadie legítimo le cobrará por ella.',
    vi: '<strong>Hãy tự gõ địa chỉ trang web.</strong> Có những trang giả mạo trông giống hệt trang thật. Dịch vụ gỡ tên thật luôn miễn phí; không bên hợp pháp nào thu phí bạn cho việc này.',
  },
  'Catalogs, magazine offers and national promotions': {
    es: 'Catálogos, ofertas de revistas y promociones nacionales',
    vi: 'Catalô, lời mời đặt báo và chương trình khuyến mãi trên cả nước',
  },
  'For mail from companies you don’t buy from, use <a href="https://www.dmachoice.org/">DMAchoice</a>, run by the Association of National Advertisers (ANA).': {
    es: 'Para el correo de empresas a las que usted no les compra, use <a href="https://www.dmachoice.org/">DMAchoice</a>, administrado por la Association of National Advertisers (ANA, asociación nacional de anunciantes).',
    vi: 'Với thư từ những công ty bạn không mua hàng, hãy dùng <a href="https://www.dmachoice.org/">DMAchoice</a>, do Association of National Advertisers (ANA, hiệp hội các nhà quảng cáo quốc gia) vận hành.',
  },
  'It costs a one-time {fee} online (checked {date}) and lasts 10 years.': {
    es: 'Cuesta un pago único de {fee} por internet (verificado el {date}) y dura 10 años.',
    vi: 'Phí trả một lần là {fee} khi đăng ký qua mạng (kiểm tra ngày {date}) và có hiệu lực 10 năm.',
  },
  'Allow about 90 days for it to take effect.': {
    es: 'Cuente con unos 90 días para que surta efecto.',
    vi: 'Cần khoảng 90 ngày để có hiệu lực.',
  },
  'The ANA estimates it cuts this kind of prospect mail by about 80%.': {
    es: 'La ANA calcula que reduce en un 80% aproximadamente este tipo de correo dirigido a posibles clientes.',
    vi: 'ANA ước tính dịch vụ này giảm khoảng 80% loại thư chào hàng này.',
  },
  'It does not cover companies you bought from or donated to in the past two years, local businesses, or political mail.': {
    es: 'No cubre a las empresas a las que usted les compró o donó en los últimos dos años, a los negocios locales ni el correo político.',
    vi: 'Dịch vụ này không áp dụng cho các công ty bạn đã mua hàng hoặc quyên góp trong hai năm qua, các doanh nghiệp địa phương, hay thư chính trị.',
  },
  'One catalog at a time': { es: 'Un catálogo a la vez', vi: 'Từng catalô một' },
  '<a href="https://www.catalogchoice.org/">Catalog Choice</a> is a free nonprofit service that sends opt-out requests to individual catalogs and mailers. Each request takes about 6 to 8 weeks.': {
    es: '<a href="https://www.catalogchoice.org/">Catalog Choice</a> es un servicio gratuito sin fines de lucro que envía solicitudes de baja a cada catálogo y remitente por separado. Cada solicitud tarda entre 6 y 8 semanas aproximadamente.',
    vi: '<a href="https://www.catalogchoice.org/">Catalog Choice</a> là dịch vụ phi lợi nhuận miễn phí, gửi yêu cầu gỡ tên đến từng catalô và từng bên gửi thư. Mỗi yêu cầu mất khoảng 6 đến 8 tuần.',
  },
  'Mail addressed to “Current Resident” or “Postal Customer” (the Postal Service’s Every Door Direct Mail) has no registry opt-out. The only route is asking each sender directly.': {
    es: 'El correo dirigido a “Current Resident” (residente actual) o “Postal Customer” (cliente postal), que es el Every Door Direct Mail del Servicio Postal, no tiene un registro para darse de baja. La única vía es pedírselo directamente a cada remitente.',
    vi: 'Thư gửi tới “Current Resident” (cư dân hiện tại) hoặc “Postal Customer” (khách hàng bưu điện), tức dịch vụ Every Door Direct Mail của Bưu điện Hoa Kỳ, không có danh sách đăng ký để gỡ tên. Cách duy nhất là yêu cầu trực tiếp từng bên gửi.',
  },
  'Bills, statements and political mail are not advertising, so these opt-outs do not cover them.': {
    es: 'Las facturas, los estados de cuenta y el correo político no son publicidad, así que estas bajas no los cubren.',
    vi: 'Hóa đơn, sao kê và thư chính trị không phải là quảng cáo, nên các cách gỡ tên này không áp dụng cho chúng.',
  },
  'Expect 6 weeks to 3 months before your mailbox visibly thins.': {
    es: 'Espere de 6 semanas a 3 meses antes de notar que llega menos correo a su buzón.',
    vi: 'Thường phải mất từ 6 tuần đến 3 tháng thì hộp thư của bạn mới vơi đi rõ rệt.',
  },
  'A paid convenience option also exists: <a href="https://www.paperkarma.com/">PaperKarma</a> lets you photograph a mail piece and files opt-out requests for you. This site has no connection to it.': {
    es: 'También existe una opción de pago por comodidad: <a href="https://www.paperkarma.com/">PaperKarma</a> le permite fotografiar un envío y presenta las solicitudes de baja por usted. Este sitio no tiene ninguna relación con ese servicio.',
    vi: 'Ngoài ra còn có một lựa chọn trả phí cho tiện: <a href="https://www.paperkarma.com/">PaperKarma</a> cho phép bạn chụp ảnh một lá thư và gửi yêu cầu gỡ tên thay bạn. Trang này không có liên hệ gì với dịch vụ đó.',
  },
  'This page collects no information and links only to the services named. Details checked {date}; fees and timing are set by each service and can change. For spam texts, <a href="/report">file a report here</a> and forward the original to <strong>7726</strong>.': {
    es: 'Esta página no recopila ninguna información y solo enlaza a los servicios mencionados. Datos verificados el {date}; cada servicio fija sus tarifas y plazos, que pueden cambiar. Para los mensajes de spam, <a href="/report">envíe un reporte aquí</a> y reenvíe el original al <strong>7726</strong>.',
    vi: 'Trang này không thu thập thông tin nào và chỉ dẫn liên kết đến các dịch vụ được nêu tên. Thông tin được kiểm tra ngày {date}; phí và thời gian do từng dịch vụ quy định và có thể thay đổi. Với tin nhắn rác, hãy <a href="/report">gửi báo cáo tại đây</a> và chuyển tiếp tin nhắn gốc đến <strong>7726</strong>.',
  },
  'The opt-outs that actually reduce paper junk mail, what each one covers, and their limits.': {
    es: 'Las vías para darse de baja que de verdad reducen el correo basura en papel, qué cubre cada una y sus límites.',
    vi: 'Những cách gỡ tên thực sự giúp giảm thư quảng cáo rác bằng giấy, phạm vi của từng cách và giới hạn của chúng.',
  },

  // ---- /opt-out ----
  'Opt out of people-search sites': {
    es: 'Darse de baja de los sitios de búsqueda de personas',
    vi: 'Gỡ tên khỏi các trang tra cứu thông tin cá nhân',
  },
  'A lot of spam texts start on a people-search site: someone looks up a name and gets a phone number. This page helps you ask the biggest sites to take your listing down.': {
    es: 'Muchos mensajes de spam empiezan en un sitio de búsqueda de personas: alguien busca un nombre y consigue un número de teléfono. Esta página le ayuda a pedir a los sitios más grandes que retiren su ficha.',
    vi: 'Rất nhiều tin nhắn rác bắt đầu từ một trang tra cứu thông tin cá nhân: ai đó tra một cái tên và lấy được số điện thoại. Trang này giúp bạn yêu cầu các trang lớn nhất gỡ trang hồ sơ của bạn xuống.',
  },
  '{name} (web form only)': { es: '{name} (solo formulario web)', vi: '{name} (chỉ qua biểu mẫu web)' },
  'The email is written in English because these companies handle requests in English.': {
    es: 'El correo se redacta en inglés porque estas empresas tramitan las solicitudes en inglés.',
    vi: 'Email được viết bằng tiếng Anh vì các công ty này xử lý yêu cầu bằng tiếng Anh.',
  },
  'What these sites are': { es: 'Qué son estos sitios', vi: 'Các trang này là gì' },
  'People-search sites publish your name, past and current addresses, phone numbers, relatives and more, collected from public records and other sources. Anyone can look you up. Taking yourself off them leaves less of your information in circulation for scammers and spammers to use.': {
    es: 'Los sitios de búsqueda de personas publican su nombre, sus direcciones actuales y anteriores, sus números de teléfono, sus familiares y más, a partir de registros públicos y otras fuentes. Cualquiera puede buscarlo. Si usted se retira de ellos, queda menos información suya en circulación que los estafadores y los spammers puedan usar.',
    vi: 'Các trang tra cứu thông tin cá nhân công bố tên, địa chỉ cũ và hiện tại, số điện thoại, người thân của bạn và nhiều thông tin khác, thu thập từ hồ sơ công khai và các nguồn khác. Bất kỳ ai cũng có thể tra cứu bạn. Gỡ tên khỏi các trang này giúp giảm lượng thông tin của bạn đang lưu hành mà kẻ lừa đảo và kẻ gửi tin rác có thể lợi dụng.',
  },
  'Suppression hides your listing from name search. It does not delete the public records underneath.': {
    es: 'La supresión oculta su ficha en las búsquedas por nombre. No borra los registros públicos de los que proviene.',
    vi: 'Việc ẩn chỉ giấu trang hồ sơ của bạn khỏi kết quả tìm theo tên. Nó không xóa các hồ sơ công khai gốc.',
  },
  'Listings come back when new data arrives. Check again every few months.': {
    es: 'Las fichas vuelven a aparecer cuando llegan datos nuevos. Revise de nuevo cada pocos meses.',
    vi: 'Trang hồ sơ sẽ xuất hiện lại khi có dữ liệu mới. Hãy kiểm tra lại vài tháng một lần.',
  },
  'Some sites ask you to prove who you are, with an email link or a phone call with a code. That is their process, not ours.': {
    es: 'Algunos sitios le piden que demuestre quién es, con un enlace por correo electrónico o una llamada telefónica con un código. Ese es su proceso, no el nuestro.',
    vi: 'Một số trang yêu cầu bạn chứng minh danh tính, qua một đường liên kết gửi bằng email hoặc một cuộc gọi kèm mã. Đó là quy trình của họ, không phải của chúng tôi.',
  },
  '<strong>Use a secondary email address.</strong> These sites send confirmation messages. A secondary address keeps them, and anything that follows, out of your main inbox.': {
    es: '<strong>Use una dirección de correo electrónico secundaria.</strong> Estos sitios envían mensajes de confirmación. Una dirección secundaria los mantiene, junto con todo lo que llegue después, fuera de su bandeja de entrada principal.',
    vi: '<strong>Hãy dùng một địa chỉ email phụ.</strong> Các trang này gửi email xác nhận. Một địa chỉ phụ giúp những email đó, và mọi thứ đến sau, không lọt vào hộp thư chính của bạn.',
  },
  '<strong>In California:</strong> the state’s <a href="{url}">Delete Request and Opt-out Platform (DROP)</a>, run by the California Privacy Protection Agency, lets you send one deletion request to every registered data broker (over 600) at once.': {
    es: '<strong>En California:</strong> la <a href="{url}">Delete Request and Opt-out Platform (DROP)</a> (plataforma estatal de solicitudes de eliminación y exclusión), administrada por la California Privacy Protection Agency (agencia de protección de la privacidad de California), le permite enviar una sola solicitud de eliminación a todos los corredores de datos registrados (más de 600) a la vez.',
    vi: '<strong>Tại California:</strong> <a href="{url}">Delete Request and Opt-out Platform (DROP)</a> (nền tảng yêu cầu xóa và gỡ tên của tiểu bang), do California Privacy Protection Agency (cơ quan bảo vệ quyền riêng tư California) vận hành, cho phép bạn gửi một yêu cầu xóa duy nhất đến tất cả các công ty môi giới dữ liệu đã đăng ký (hơn 600 công ty) cùng một lúc.',
  },
  'Write the email': { es: 'Redactar el correo', vi: 'Soạn email' },
  'Nothing you type here is sent to this site: your browser builds the email and hands it to your own email app.': {
    es: 'Nada de lo que escriba aquí se envía a este sitio: su navegador redacta el correo y lo pasa a su propia aplicación de correo.',
    vi: 'Không có gì bạn nhập ở đây được gửi đến trang này: trình duyệt của bạn soạn email và chuyển nó sang ứng dụng email của chính bạn.',
  },
  'The email builder needs JavaScript. You can still use the addresses and forms in the list below.': {
    es: 'El generador de correos necesita JavaScript. Aun así, puede usar las direcciones y los formularios de la lista de abajo.',
    vi: 'Công cụ soạn email cần JavaScript. Bạn vẫn có thể dùng các địa chỉ và biểu mẫu trong danh sách bên dưới.',
  },
  'Your full name': { es: 'Su nombre completo', vi: 'Họ và tên đầy đủ của bạn' },
  'The site you want to contact': { es: 'El sitio con el que quiere comunicarse', vi: 'Trang bạn muốn liên hệ' },
  'The URL of your listing on that site <span class="optional">(optional)</span>': {
    es: 'La URL de su ficha en ese sitio <span class="optional">(opcional)</span>',
    vi: 'URL trang hồ sơ của bạn trên trang đó <span class="optional">(không bắt buộc)</span>',
  },
  'Search for yourself on the site and copy the address of your listing page.': {
    es: 'Búsquese en el sitio y copie la dirección de la página de su ficha.',
    vi: 'Hãy tự tìm tên mình trên trang đó và sao chép địa chỉ trang hồ sơ của bạn.',
  },
  'The email address you want the reply sent to': {
    es: 'La dirección de correo electrónico a la que quiere recibir la respuesta',
    vi: 'Địa chỉ email bạn muốn nhận thư trả lời',
  },
  'Write my email': { es: 'Redactar mi correo', vi: 'Soạn email của tôi' },
  'Your email': { es: 'Su correo', vi: 'Email của bạn' },
  'Read it before you send it. It opens in your email app; nothing is sent until you send it there.': {
    es: 'Léalo antes de enviarlo. Se abre en su aplicación de correo; no se envía nada hasta que usted lo envíe desde allí.',
    vi: 'Hãy đọc kỹ trước khi gửi. Email sẽ mở trong ứng dụng email của bạn; không có gì được gửi đi cho đến khi bạn bấm gửi ở đó.',
  },
  '<dt>To</dt><dd id="o-to"></dd><dt>Subject</dt><dd id="o-subject"></dd>': {
    es: '<dt>Para</dt><dd id="o-to"></dd><dt>Asunto</dt><dd id="o-subject"></dd>',
    vi: '<dt>Người nhận</dt><dd id="o-to"></dd><dt>Tiêu đề</dt><dd id="o-subject"></dd>',
  },
  'Open in my email': { es: 'Abrir en mi correo', vi: 'Mở trong ứng dụng email' },
  '<span id="o-fo-name"></span> takes opt-outs only through its web form.': {
    es: '<span id="o-fo-name"></span> solo acepta solicitudes de baja a través de su formulario web.',
    vi: '<span id="o-fo-name"></span> chỉ nhận yêu cầu gỡ qua biểu mẫu web của mình.',
  },
  'The sites and their opt-out routes': {
    es: 'Los sitios y sus vías para darse de baja',
    vi: 'Các trang và cách gỡ tên trên từng trang',
  },

  // ---- /opt-out: More data brokers (MORE_BROKERS, WORK_BROKERS in pages.ts) ----
  'More data brokers': { es: 'Más corredores de datos', vi: 'Thêm các công ty môi giới dữ liệu' },
  'Paid removal services cover hundreds of data brokers. These are the next ones to do yourself, each through its own web form, so they are not in the email builder.': {
    es: 'Los servicios de eliminación de pago cubren cientos de corredores de datos. Estos son los siguientes que puede hacer usted mismo, cada uno con su propio formulario web, por eso no están en el generador de correos.',
    vi: 'Các dịch vụ gỡ thông tin trả phí làm việc với hàng trăm công ty môi giới dữ liệu. Đây là những công ty tiếp theo bạn có thể tự làm, mỗi nơi qua biểu mẫu web riêng, nên chúng không có trong công cụ soạn email.',
  },
  '<strong>If your work email or job is listed:</strong> these work-contact databases sell business profiles.': {
    es: '<strong>Si aparecen su correo del trabajo o su empleo:</strong> estas bases de datos de contactos laborales venden perfiles profesionales.',
    vi: '<strong>Nếu email công việc hoặc chức danh của bạn bị đăng:</strong> các cơ sở dữ liệu liên hệ công việc này bán hồ sơ nghề nghiệp.',
  },
  'TruePeopleSearch, FastPeopleSearch, FamilyTreeNow, USPhoneBook, ZabaSearch, Radaris, Nuwber and PeopleFinders blocked our automated checks, so we could not confirm their opt-out pages and do not list them here. PeekYou no longer runs a search: its site now shows a court notice.': {
    es: 'TruePeopleSearch, FastPeopleSearch, FamilyTreeNow, USPhoneBook, ZabaSearch, Radaris, Nuwber y PeopleFinders bloquearon nuestras verificaciones automáticas, así que no pudimos confirmar sus páginas para darse de baja y no los incluimos aquí. PeekYou ya no ofrece búsquedas: su sitio ahora muestra un aviso judicial.',
    vi: 'TruePeopleSearch, FastPeopleSearch, FamilyTreeNow, USPhoneBook, ZabaSearch, Radaris, Nuwber và PeopleFinders đã chặn việc kiểm tra tự động của chúng tôi, nên chúng tôi không thể xác nhận trang gỡ tên của họ và không liệt kê ở đây. PeekYou không còn cung cấp tra cứu: trang của họ giờ chỉ hiển thị một thông báo của tòa án.',
  },
  CheckPeople: { es: 'CheckPeople', vi: 'CheckPeople' },
  'Its Suppression Center starts with your email address and sends a verification link; from there you manage your listing on the people-search sites CheckPeople owns.': {
    es: 'Su Suppression Center empieza con su dirección de correo electrónico y le envía un enlace de verificación; desde ahí administra su ficha en los sitios de búsqueda de personas que son de CheckPeople.',
    vi: 'Suppression Center của họ bắt đầu bằng địa chỉ email của bạn và gửi một đường liên kết xác minh; từ đó bạn quản lý trang hồ sơ của mình trên các trang tra cứu mà CheckPeople sở hữu.',
  },
  'CheckPeople Suppression Center': {
    es: 'Centro de supresión de CheckPeople (Suppression Center)',
    vi: 'Trung tâm ẩn thông tin của CheckPeople (Suppression Center)',
  },
  ThatsThem: { es: 'ThatsThem', vi: 'ThatsThem' },
  'The opt-out form asks for your full name, street address, city, state, ZIP code, email and phone. ThatsThem says requests are usually processed within 72 hours and it emails you when done.': {
    es: 'El formulario pide su nombre completo, dirección, ciudad, estado, código postal, correo electrónico y teléfono. ThatsThem dice que suele procesar las solicitudes en 72 horas y le avisa por correo electrónico cuando termina.',
    vi: 'Biểu mẫu yêu cầu họ tên đầy đủ, địa chỉ nhà, thành phố, tiểu bang, mã ZIP, email và số điện thoại. ThatsThem cho biết yêu cầu thường được xử lý trong vòng 72 giờ và họ sẽ gửi email cho bạn khi xong.',
  },
  'ThatsThem opt-out': { es: 'Darse de baja de ThatsThem', vi: 'Gỡ tên khỏi ThatsThem' },
  Pipl: { es: 'Pipl', vi: 'Pipl' },
  'The removal form asks for your full name, email address and a short message, and lets you ask for deletion. Pipl may email you to verify the request.': {
    es: 'El formulario pide su nombre completo, su correo electrónico y un mensaje breve, y le permite pedir que borren sus datos. Pipl puede escribirle por correo electrónico para verificar la solicitud.',
    vi: 'Biểu mẫu yêu cầu họ tên đầy đủ, địa chỉ email và một tin nhắn ngắn, và cho phép bạn yêu cầu xóa dữ liệu. Pipl có thể gửi email cho bạn để xác minh yêu cầu.',
  },
  'Pipl: Request removal of your personal information': {
    es: 'Pipl: solicitar que eliminen su información personal',
    vi: 'Pipl: yêu cầu gỡ thông tin cá nhân của bạn',
  },
  Acxiom: { es: 'Acxiom', vi: 'Acxiom' },
  'A marketing data broker rather than a search site. Its opt-out page takes requests from anyone in the US to stop the sale of their data, and points to requests to see or delete it.': {
    es: 'Es un corredor de datos de mercadeo, no un sitio de búsqueda. Su página acepta solicitudes de cualquier persona en EE. UU. para que deje de vender sus datos, e indica cómo pedir verlos o borrarlos.',
    vi: 'Đây là công ty môi giới dữ liệu tiếp thị, không phải trang tra cứu. Trang từ chối của họ nhận yêu cầu ngừng bán dữ liệu từ bất kỳ ai ở Mỹ, và chỉ cách yêu cầu xem hoặc xóa dữ liệu đó.',
  },
  'Acxiom opt-out requests': { es: 'Solicitudes para darse de baja de Acxiom', vi: 'Yêu cầu từ chối của Acxiom' },
  'LexisNexis Risk Solutions': { es: 'LexisNexis Risk Solutions', vi: 'LexisNexis Risk Solutions' },
  'Its opt-out page covers direct marketing lists, prescreened credit and insurance offers, and an opt-out for people whose personal safety is under threat.': {
    es: 'Su página cubre las listas de mercadeo directo, las ofertas preaprobadas de crédito y seguros, y una opción para personas cuya seguridad personal está en riesgo.',
    vi: 'Trang từ chối của họ bao gồm danh sách tiếp thị trực tiếp, các lời mời tín dụng và bảo hiểm được sàng lọc trước, và một lựa chọn cho những người mà an toàn cá nhân đang bị đe dọa.',
  },
  'LexisNexis: Request an opt-out': { es: 'LexisNexis: solicitar la baja', vi: 'LexisNexis: yêu cầu từ chối' },
  ZoomInfo: { es: 'ZoomInfo', vi: 'ZoomInfo' },
  'Use the Request Removal link on its privacy page. Once processed, your profile is no longer available in ZoomInfo’s products.': {
    es: 'Use el enlace “Request Removal” de su página de privacidad. Una vez procesada la solicitud, su perfil deja de estar disponible en los productos de ZoomInfo.',
    vi: 'Dùng đường liên kết “Request Removal” trên trang quyền riêng tư của họ. Sau khi được xử lý, hồ sơ của bạn không còn có trong các sản phẩm của ZoomInfo.',
  },
  'ZoomInfo: Your privacy (links to its removal request)': {
    es: 'ZoomInfo: su privacidad (enlaza a la solicitud de eliminación)',
    vi: 'ZoomInfo: quyền riêng tư của bạn (có liên kết đến yêu cầu gỡ)',
  },
  Lusha: { es: 'Lusha', vi: 'Lusha' },
  'Lusha’s privacy notice links to this page to remove your data. After you opt out, it keeps you on a suppression list.': {
    es: 'El aviso de privacidad de Lusha enlaza a esta página para eliminar sus datos. Después de darse de baja, lo mantiene en una lista de supresión.',
    vi: 'Thông báo quyền riêng tư của Lusha dẫn đến trang này để gỡ dữ liệu của bạn. Sau khi bạn từ chối, họ giữ bạn trong một danh sách loại trừ.',
  },
  'Lusha: Request removal': { es: 'Lusha: solicitar la eliminación', vi: 'Lusha: yêu cầu gỡ' },
  Apollo: { es: 'Apollo', vi: 'Apollo' },
  'Enter your work email address on its removal page. Apollo removes your profile and keeps only that address, to honor the opt-out.': {
    es: 'Escriba su correo electrónico del trabajo en su página de eliminación. Apollo elimina su perfil y solo guarda esa dirección, para respetar la baja.',
    vi: 'Nhập địa chỉ email công việc của bạn trên trang gỡ của họ. Apollo gỡ hồ sơ của bạn và chỉ giữ lại địa chỉ đó để tôn trọng yêu cầu từ chối.',
  },
  'Apollo: Remove your information': { es: 'Apollo: eliminar su información', vi: 'Apollo: gỡ thông tin của bạn' },

  // ---- /opt-out: Stop it coming back (KEEP_OFF in pages.ts) ----
  'Stop it coming back': { es: 'Evite que vuelva a aparecer', vi: 'Ngăn thông tin quay lại' },
  'Paid removal services charge for doing this over and over: they find listings, file opt-outs, and check again every few months because listings come back. These free steps keep less of your data flowing back in.': {
    es: 'Los servicios de eliminación de pago cobran por hacer esto una y otra vez: buscan las fichas, piden la baja y vuelven a revisar cada pocos meses porque las fichas reaparecen. Estos pasos gratuitos hacen que vuelvan a circular menos datos suyos.',
    vi: 'Các dịch vụ gỡ thông tin trả phí thu tiền để làm việc này lặp đi lặp lại: tìm hồ sơ, gửi yêu cầu gỡ, và kiểm tra lại vài tháng một lần vì hồ sơ sẽ xuất hiện lại. Những bước miễn phí này giúp ít dữ liệu của bạn quay lại hơn.',
  },
  'Paid services cannot delete public records, court records or property records either, and neither can this page. Suppression hides a listing; it does not delete the record.': {
    es: 'Los servicios de pago tampoco pueden borrar registros públicos, judiciales ni de propiedad, y esta página tampoco. La supresión oculta una ficha; no borra el registro.',
    vi: 'Các dịch vụ trả phí cũng không thể xóa hồ sơ công khai, hồ sơ tòa án hay hồ sơ nhà đất, và trang này cũng vậy. Việc ẩn chỉ giấu trang hồ sơ; nó không xóa hồ sơ gốc.',
  },
  'Mask your email address': { es: 'Oculte su dirección de correo electrónico', vi: 'Che địa chỉ email của bạn' },
  'Give sign-ups a free forwarding address instead of your real one, so your real address does not spread to new lists. DuckDuckGo Email Protection makes unlimited addresses; Firefox Relay’s free plan gives you 5 and SimpleLogin’s gives you 10.': {
    es: 'Al registrarse en algo, dé una dirección de reenvío gratuita en lugar de la verdadera, para que su dirección real no llegue a nuevas listas. DuckDuckGo Email Protection crea direcciones ilimitadas; el plan gratuito de Firefox Relay le da 5 y el de SimpleLogin le da 10.',
    vi: 'Khi đăng ký, hãy dùng một địa chỉ chuyển tiếp miễn phí thay cho địa chỉ thật, để địa chỉ thật của bạn không lan sang các danh sách mới. DuckDuckGo Email Protection tạo địa chỉ không giới hạn; gói miễn phí của Firefox Relay cho bạn 5 địa chỉ và của SimpleLogin cho 10.',
  },
  'DuckDuckGo Email Protection': { es: 'DuckDuckGo Email Protection', vi: 'DuckDuckGo Email Protection' },
  'Firefox Relay': { es: 'Firefox Relay', vi: 'Firefox Relay' },
  'SimpleLogin plans': { es: 'Planes de SimpleLogin', vi: 'Các gói của SimpleLogin' },
  'Mask your phone number': { es: 'Oculte su número de teléfono', vi: 'Che số điện thoại của bạn' },
  'Google Voice gives you a second phone number for calls and texts; in the US you choose it, and almost all calls to the US and Canada are free. Give it to loyalty cards, deliveries and sign-ups instead of your own.': {
    es: 'Google Voice le da un segundo número de teléfono para llamadas y mensajes; en EE. UU. usted lo elige, y casi todas las llamadas a EE. UU. y Canadá son gratis. Úselo en tarjetas de fidelidad, entregas y registros en lugar del suyo.',
    vi: 'Google Voice cho bạn một số điện thoại thứ hai để gọi và nhắn tin; ở Mỹ bạn được tự chọn số, và hầu hết các cuộc gọi đến Mỹ và Canada đều miễn phí. Hãy dùng số này cho thẻ thành viên, giao hàng và đăng ký thay cho số của bạn.',
  },
  'Google Voice Help: Set up Google Voice': { es: 'Ayuda de Google Voice: configurar Google Voice', vi: 'Trợ giúp Google Voice: thiết lập Google Voice' },
  'Mask your card number': { es: 'Oculte el número de su tarjeta', vi: 'Che số thẻ của bạn' },
  'Privacy.com’s free plan makes up to 12 virtual card numbers a month, each locked to one shop or used once. Many banks offer their own virtual card numbers too; look in your bank’s app.': {
    es: 'El plan gratuito de Privacy.com crea hasta 12 números de tarjeta virtual al mes, cada uno limitado a una tienda o de un solo uso. Muchos bancos también ofrecen sus propios números de tarjeta virtual; busque en la app de su banco.',
    vi: 'Gói miễn phí của Privacy.com tạo tối đa 12 số thẻ ảo mỗi tháng, mỗi thẻ chỉ dùng cho một cửa hàng hoặc dùng một lần. Nhiều ngân hàng cũng có số thẻ ảo riêng; hãy xem trong ứng dụng ngân hàng của bạn.',
  },
  'Privacy.com plans': { es: 'Planes de Privacy.com', vi: 'Các gói của Privacy.com' },
  'Close old accounts': { es: 'Cierre las cuentas viejas', vi: 'Đóng các tài khoản cũ' },
  'Deleting an account is the only way to stop that company holding your data. JustDeleteMe has direct links to delete your account at hundreds of sites, and says how hard each one is.': {
    es: 'Borrar una cuenta es la única manera de que esa empresa deje de guardar sus datos. JustDeleteMe tiene enlaces directos para borrar su cuenta en cientos de sitios, e indica lo difícil que es en cada uno.',
    vi: 'Xóa tài khoản là cách duy nhất để công ty đó không còn giữ dữ liệu của bạn. JustDeleteMe có đường liên kết trực tiếp để xóa tài khoản trên hàng trăm trang, và cho biết mỗi trang khó đến mức nào.',
  },
  JustDeleteMe: { es: 'JustDeleteMe', vi: 'JustDeleteMe' },
  'Check for breaches': { es: 'Revise si hubo filtraciones', vi: 'Kiểm tra các vụ rò rỉ dữ liệu' },
  'Have I Been Pwned is free: enter your email address to see which data breaches it was in. Change the password at each site it names, and delete the accounts you no longer use.': {
    es: 'Have I Been Pwned es gratis: escriba su dirección de correo electrónico para ver en qué filtraciones de datos apareció. Cambie la contraseña en cada sitio que mencione y borre las cuentas que ya no usa.',
    vi: 'Have I Been Pwned miễn phí: nhập địa chỉ email của bạn để xem nó đã nằm trong những vụ rò rỉ dữ liệu nào. Đổi mật khẩu ở từng trang được nêu tên, và xóa các tài khoản bạn không còn dùng.',
  },
  'Have I Been Pwned': { es: 'Have I Been Pwned', vi: 'Kiểm tra trên Have I Been Pwned' },
  'Lock down social accounts': { es: 'Proteja sus redes sociales', vi: 'Khóa chặt tài khoản mạng xã hội' },
  'Make your accounts private, turn off being found by search engines where there is a setting for it, and hide or delete old public posts. LinkedIn’s Visibility settings control who can see your profile, and TikTok’s help explains choosing between a private and a public account.': {
    es: 'Ponga sus cuentas en privado, desactive que los buscadores lo encuentren donde exista esa opción, y oculte o borre publicaciones públicas antiguas. Los ajustes de visibilidad (Visibility) de LinkedIn controlan quién puede ver su perfil, y la ayuda de TikTok explica cómo elegir entre una cuenta privada y una pública.',
    vi: 'Đặt tài khoản ở chế độ riêng tư, tắt tùy chọn cho công cụ tìm kiếm tìm thấy bạn nếu có, và ẩn hoặc xóa các bài đăng công khai cũ. Phần cài đặt Hiển thị (Visibility) của LinkedIn kiểm soát ai có thể xem hồ sơ của bạn, và trang trợ giúp của TikTok giải thích cách chọn giữa tài khoản riêng tư và công khai.',
  },
  'LinkedIn Help: Manage your account and privacy settings': {
    es: 'Ayuda de LinkedIn: administrar la configuración de cuenta y privacidad',
    vi: 'Trợ giúp LinkedIn: quản lý cài đặt tài khoản và quyền riêng tư',
  },
  'TikTok Support: Account privacy settings': {
    es: 'Soporte de TikTok: configuración de privacidad de la cuenta',
    vi: 'Hỗ trợ TikTok: cài đặt quyền riêng tư của tài khoản',
  },
  'Permission Slip': { es: 'Permission Slip', vi: 'Permission Slip' },
  'A free app, now part of DeleteMe, that sends do-not-sell and delete requests to the companies you pick and tracks each one. Its paid Plus plan adds automatic broker opt-outs; the free plan is enough to send the requests yourself.': {
    es: 'Una app gratuita, que ahora forma parte de DeleteMe, que envía solicitudes de no vender y de borrar sus datos a las empresas que usted elija y sigue cada una. Su plan de pago Plus agrega bajas automáticas en corredores de datos; el plan gratuito basta para enviar las solicitudes usted mismo.',
    vi: 'Một ứng dụng miễn phí, nay thuộc DeleteMe, gửi yêu cầu không bán và xóa dữ liệu đến các công ty bạn chọn và theo dõi từng yêu cầu. Gói Plus trả phí có thêm tính năng tự động từ chối với các công ty môi giới; gói miễn phí đủ để bạn tự gửi yêu cầu.',
  },
  'Address confidentiality programs': { es: 'Programas de confidencialidad de domicilio', vi: 'Chương trình bảo mật địa chỉ' },
  'If you are at risk from stalking or domestic violence, many states run a program so you do not have to give out your home address. Check your state’s program; the Safety Net Project keeps a table of them (last updated March 2023).': {
    es: 'Si corre peligro por acoso o violencia doméstica, muchos estados tienen un programa para que no tenga que dar la dirección de su casa. Consulte el programa de su estado; el Safety Net Project mantiene una tabla con todos ellos (actualizada por última vez en marzo de 2023).',
    vi: 'Nếu bạn gặp nguy hiểm vì bị theo dõi, quấy rối hoặc bạo lực gia đình, nhiều tiểu bang có chương trình để bạn không phải cung cấp địa chỉ nhà. Hãy tìm chương trình của tiểu bang bạn; Safety Net Project có một bảng liệt kê các chương trình này (cập nhật lần cuối tháng 3 năm 2023).',
  },
  'Safety Net Project: Address Confidentiality Programs': {
    es: 'Safety Net Project: programas de confidencialidad de domicilio',
    vi: 'Safety Net Project: các chương trình bảo mật địa chỉ',
  },
  'Facebook, Instagram and X blocked our automated checks, so we do not link their privacy settings here.': {
    es: 'Facebook, Instagram y X bloquearon nuestras verificaciones automáticas, así que no enlazamos aquí su configuración de privacidad.',
    vi: 'Facebook, Instagram và X đã chặn việc kiểm tra tự động của chúng tôi, nên chúng tôi không đưa liên kết đến phần cài đặt quyền riêng tư của họ ở đây.',
  },
  'Check again in three months': { es: 'Vuelva a revisar en tres meses', vi: 'Kiểm tra lại sau ba tháng' },
  'Listings come back when new data arrives. Come back to this page in three months and go through the list again.': {
    es: 'Las fichas vuelven a aparecer cuando llegan datos nuevos. Regrese a esta página en tres meses y repase la lista otra vez.',
    vi: 'Hồ sơ sẽ xuất hiện lại khi có dữ liệu mới. Hãy quay lại trang này sau ba tháng và làm lại danh sách.',
  },
  'Add a reminder to my calendar': { es: 'Agregar un recordatorio a mi calendario', vi: 'Thêm lời nhắc vào lịch của tôi' },
  'The calendar file is made in your browser from today’s date. Nothing is sent to this site or stored.': {
    es: 'El archivo de calendario se crea en su navegador a partir de la fecha de hoy. No se envía nada a este sitio ni se guarda nada.',
    vi: 'Tệp lịch được tạo ngay trong trình duyệt của bạn dựa trên ngày hôm nay. Không có gì được gửi đến trang này hay được lưu lại.',
  },
  'Other opt-outs': { es: 'Otras formas de darse de baja', vi: 'Các cách gỡ tên khác' },
  'These cover calls, mail and ads rather than people-search listings. Each one takes a form or a phone call, not an email.': {
    es: 'Estas cubren llamadas, correo postal y anuncios, no fichas de búsqueda de personas. Cada una se hace con un formulario o una llamada, no por correo electrónico.',
    vi: 'Những cách này áp dụng cho cuộc gọi, thư bưu điện và quảng cáo, chứ không phải trang hồ sơ trên trang tra cứu thông tin cá nhân. Mỗi cách cần điền biểu mẫu hoặc gọi điện, không phải gửi email.',
  },
  'OptOutPrescreen.com (prescreened credit and insurance offers) and the Digital Advertising Alliance’s ad opt-out blocked our automated checks, so we do not link them here. The <a href="/junk-mail#prescreened">junk mail guide</a> describes OptOutPrescreen.': {
    es: 'OptOutPrescreen.com (ofertas preseleccionadas de crédito y seguros) y el sistema de exclusión de anuncios de la Digital Advertising Alliance bloquearon nuestras verificaciones automáticas, así que no los enlazamos aquí. La <a href="/junk-mail#prescreened">guía sobre el correo basura</a> describe OptOutPrescreen.',
    vi: 'OptOutPrescreen.com (lời mời tín dụng và bảo hiểm được sàng lọc trước) và công cụ từ chối quảng cáo của Digital Advertising Alliance đã chặn việc kiểm tra tự động của chúng tôi, nên chúng tôi không dẫn liên kết ở đây. <a href="/junk-mail#prescreened">Hướng dẫn về thư quảng cáo rác</a> có mô tả OptOutPrescreen.',
  },
  'This page collects no information and links only to the sites named. Routes checked {date}; each site sets its own process and can change it. For spam texts, <a href="/report">file a report here</a> and forward the original to <strong>7726</strong>.': {
    es: 'Esta página no recopila ninguna información y solo enlaza a los sitios mencionados. Vías verificadas el {date}; cada sitio fija su propio proceso y puede cambiarlo. Para los mensajes de spam, <a href="/report">envíe un reporte aquí</a> y reenvíe el original al <strong>7726</strong>.',
    vi: 'Trang này không thu thập thông tin nào và chỉ dẫn liên kết đến các trang được nêu tên. Các cách gỡ tên được kiểm tra ngày {date}; mỗi trang tự đặt quy trình riêng và có thể thay đổi. Với tin nhắn rác, hãy <a href="/report">gửi báo cáo tại đây</a> và chuyển tiếp tin nhắn gốc đến <strong>7726</strong>.',
  },
  'How to get your listing off the major people-search sites, with an email builder that runs in your browser, and the limits of opting out.': {
    es: 'Cómo retirar su ficha de los principales sitios de búsqueda de personas, con un generador de correos que funciona en su navegador, y los límites de darse de baja.',
    vi: 'Cách gỡ trang hồ sơ của bạn khỏi các trang tra cứu thông tin cá nhân lớn, kèm công cụ soạn email chạy ngay trong trình duyệt, và giới hạn của việc gỡ tên.',
  },

  // ---- /opt-out: OPT_OUT_SITES rows (covers, emailSource, formLabel, note) ----
  'Also covers {list}.': { es: 'También cubre {list}.', vi: 'Áp dụng luôn cho {list}.' },
  '<dt>Email</dt><dd>{link} <span class="meta">({source})</span></dd>': {
    es: '<dt>Correo electrónico</dt><dd>{link} <span class="meta">({source})</span></dd>',
    vi: '<dt>Email</dt><dd>{link} <span class="meta">({source})</span></dd>',
  },
  '<dt>Web form</dt><dd>{link}</dd>': {
    es: '<dt>Formulario web</dt><dd>{link}</dd>',
    vi: '<dt>Biểu mẫu web</dt><dd>{link}</dd>',
  },
  'listed on its Suppression Center page': {
    es: 'publicada en su página del Suppression Center',
    vi: 'được nêu trên trang Suppression Center của họ',
  },
  'listed in its privacy policy and its California registry filing': {
    es: 'publicada en su política de privacidad y en su inscripción en el registro de California',
    vi: 'được nêu trong chính sách quyền riêng tư và hồ sơ đăng ký tại California của họ',
  },
  'listed on its opt-out page': {
    es: 'publicada en su página para darse de baja',
    vi: 'được nêu trên trang gỡ tên của họ',
  },
  'PeopleConnect Suppression Center': {
    es: 'Centro de supresión de PeopleConnect (Suppression Center)',
    vi: 'Trung tâm ẩn thông tin của PeopleConnect (Suppression Center)',
  },
  'BeenVerified privacy policy (links to its opt-out form)': {
    es: 'Política de privacidad de BeenVerified (enlaza a su formulario para darse de baja)',
    vi: 'Chính sách quyền riêng tư của BeenVerified (có liên kết đến biểu mẫu gỡ tên)',
  },
  'Spokeo opt-out': { es: 'Formulario de baja de Spokeo', vi: 'Trang gỡ tên của Spokeo' },
  'Whitepages opt-out': { es: 'Formulario de baja de Whitepages', vi: 'Trang gỡ tên của Whitepages' },
  'The form starts with your email address and sends a verification link; one suppression covers all four sites.': {
    es: 'El formulario empieza pidiendo su dirección de correo electrónico y le envía un enlace de verificación; una sola supresión cubre los cuatro sitios.',
    vi: 'Biểu mẫu bắt đầu bằng địa chỉ email của bạn và gửi một đường liên kết xác minh; một lần ẩn áp dụng cho cả bốn trang.',
  },
  'BeenVerified verifies your identity before it acts on a request.': {
    es: 'BeenVerified verifica su identidad antes de tramitar una solicitud.',
    vi: 'BeenVerified xác minh danh tính của bạn trước khi xử lý yêu cầu.',
  },
  'The form asks for the URL of your listing and an email address, then sends a confirmation link. Each listing is opted out separately.': {
    es: 'El formulario pide la URL de su ficha y una dirección de correo electrónico, y luego envía un enlace de confirmación. Cada ficha se da de baja por separado.',
    vi: 'Biểu mẫu yêu cầu URL trang hồ sơ của bạn và một địa chỉ email, rồi gửi đường liên kết xác nhận. Mỗi trang hồ sơ phải được gỡ riêng.',
  },
  'The form asks for the URL of your listing, then verifies you with an automated phone call and a 4-digit code.': {
    es: 'El formulario pide la URL de su ficha y luego verifica su identidad con una llamada automática y un código de 4 dígitos.',
    vi: 'Biểu mẫu yêu cầu URL trang hồ sơ của bạn, rồi xác minh bạn bằng một cuộc gọi tự động và mã gồm 4 chữ số.',
  },
  'MyLife verifies your identity before it acts, for example by confirming your email or home address.': {
    es: 'MyLife verifica su identidad antes de actuar, por ejemplo confirmando su correo electrónico o su domicilio.',
    vi: 'MyLife xác minh danh tính của bạn trước khi xử lý, ví dụ bằng cách xác nhận email hoặc địa chỉ nhà của bạn.',
  },

  // ---- /opt-out: OTHER_OPT_OUTS rows (stops, urlLabel, note) ----
  '<dt>Stops</dt><dd>{stops}</dd><dt>Route</dt><dd>{link}</dd>': {
    es: '<dt>Qué frena</dt><dd>{stops}</dd><dt>Vía</dt><dd>{link}</dd>',
    vi: '<dt>Chặn được</dt><dd>{stops}</dd><dt>Cách thực hiện</dt><dd>{link}</dd>',
  },
  '<dt>Phone</dt><dd>{link}</dd>': {
    es: '<dt>Teléfono</dt><dd>{link}</dd>',
    vi: '<dt>Điện thoại</dt><dd>{link}</dd>',
  },
  'Telemarketing calls': { es: 'Llamadas de telemercadeo', vi: 'Cuộc gọi tiếp thị qua điện thoại' },
  'Unsolicited marketing mail': { es: 'Correo publicitario no solicitado', vi: 'Thư tiếp thị không mong muốn' },
  'Valpak’s blue-envelope coupon mailings': {
    es: 'Los envíos de cupones de Valpak en sobre azul',
    vi: 'Thư phiếu giảm giá trong phong bì xanh của Valpak',
  },
  'Some targeted online ads, one setting at a time': {
    es: 'Algunos anuncios dirigidos en internet, un ajuste a la vez',
    vi: 'Một số quảng cáo nhắm mục tiêu trên mạng, chỉnh từng cài đặt một',
  },
  'Register a number at donotcall.gov': { es: 'Registre un número en donotcall.gov', vi: 'Đăng ký số điện thoại tại donotcall.gov' },
  'DMAchoice registration': { es: 'Inscripción en DMAchoice', vi: 'Đăng ký DMAchoice' },
  'Valpak address removal': { es: 'Retiro de dirección de Valpak', vi: 'Gỡ địa chỉ khỏi Valpak' },
  'NAI: How to opt out': { es: 'NAI: cómo darse de baja', vi: 'NAI: cách từ chối quảng cáo nhắm mục tiêu' },
  'Free, for home or mobile numbers. Most telemarketers should stop calling 31 days after you register; charities, political groups, debt collectors and surveys may still call.': {
    es: 'Gratis, para números fijos o móviles. La mayoría de las empresas de telemercadeo deben dejar de llamar 31 días después de que usted se registre; las organizaciones benéficas, los grupos políticos, los cobradores de deudas y las encuestas pueden seguir llamando.',
    vi: 'Miễn phí, cho số điện thoại bàn hoặc di động. Phần lớn các bên tiếp thị qua điện thoại phải ngừng gọi sau 31 ngày kể từ khi bạn đăng ký; các tổ chức từ thiện, nhóm chính trị, bên đòi nợ và các cuộc khảo sát vẫn có thể gọi.',
  },
  'Run by the ANA. A {fee} fee online ($9 by mail) for a 10-year registration. The site says it will not eliminate all promotional mail.': {
    es: 'Lo administra la ANA. Cuesta {fee} por internet ($9 por correo postal) por una inscripción de 10 años. El sitio advierte que no eliminará todo el correo promocional.',
    vi: 'Do ANA vận hành. Phí {fee} khi đăng ký qua mạng ($9 qua bưu điện) cho thời hạn 10 năm. Trang này cho biết dịch vụ sẽ không loại bỏ hết mọi thư khuyến mãi.',
  },
  'Covers Valpak mailings only. Valpak says it can take several weeks for them to stop, because mailings are prepared weeks in advance.': {
    es: 'Solo cubre los envíos de Valpak. Valpak indica que pueden pasar varias semanas hasta que dejen de llegar, porque los envíos se preparan con semanas de anticipación.',
    vi: 'Chỉ áp dụng cho thư của Valpak. Valpak cho biết có thể mất vài tuần thư mới ngừng đến, vì thư được chuẩn bị trước nhiều tuần.',
  },
  'There is no single switch: its old opt-out tool now redirects to this guide to the ad privacy settings in your browser, phone and TV, plus a Chrome extension that sends a Global Privacy Control signal.': {
    es: 'No hay un solo interruptor: su antigua herramienta de exclusión ahora redirige a esta guía sobre los ajustes de privacidad de anuncios de su navegador, teléfono y televisor, además de una extensión de Chrome que envía una señal Global Privacy Control (control global de privacidad).',
    vi: 'Không có một nút bấm duy nhất: công cụ từ chối cũ của họ nay chuyển hướng đến hướng dẫn này về cài đặt quyền riêng tư quảng cáo trên trình duyệt, điện thoại và TV của bạn, cùng một tiện ích Chrome gửi tín hiệu Global Privacy Control (yêu cầu không bán hay chia sẻ dữ liệu của bạn).',
  },

  // ---- /opt-out: Google and More places to opt out (GOOGLE_OPT_OUTS, MORE_OPT_OUTS) ----
  'Settings in your Google Account that change what Google keeps about you and what it shows about you in Search and Maps. Most of them need you to be signed in.': {
    es: 'Ajustes de su cuenta de Google que cambian lo que Google guarda sobre usted y lo que muestra sobre usted en el buscador y en Maps. Para la mayoría tiene que haber iniciado sesión.',
    vi: 'Các cài đặt trong Tài khoản Google quyết định Google lưu những gì về bạn và hiển thị những gì về bạn trên Google Tìm kiếm và Google Maps. Hầu hết đều cần bạn đăng nhập.',
  },
  'More places to opt out': { es: 'Más lugares donde darse de baja', vi: 'Những nơi khác để từ chối chia sẻ dữ liệu' },
  'Settings at other companies that collect data about you. Each link goes to the company’s own page.': {
    es: 'Ajustes en otras empresas que recopilan datos sobre usted. Cada enlace lleva a la página de la propia empresa.',
    vi: 'Các cài đặt tại những công ty khác thu thập dữ liệu về bạn. Mỗi đường liên kết dẫn đến trang của chính công ty đó.',
  },
  'LG and Roku TV settings, Meta (Facebook) ad settings and Bing’s removal request could not be checked automatically, so we do not list them here.': {
    es: 'No pudimos comprobar de forma automática los ajustes de los televisores LG y Roku, los ajustes de anuncios de Meta (Facebook) ni la solicitud de eliminación de Bing, así que no los incluimos aquí.',
    vi: 'Chúng tôi không kiểm tra tự động được cài đặt TV của LG và Roku, cài đặt quảng cáo của Meta (Facebook) và yêu cầu gỡ bỏ của Bing, nên không liệt kê ở đây.',
  },
  '<dt>Go to</dt><dd>{links}</dd>': {
    es: '<dt>Dónde</dt><dd>{links}</dd>',
    vi: '<dt>Truy cập</dt><dd>{links}</dd>',
  },
  '<dt>Email</dt><dd>{link}</dd>': {
    es: '<dt>Correo</dt><dd>{link}</dd>',
    vi: '<dt>Email</dt><dd>{link}</dd>',
  },
  // Google entries
  'Blur your house on Google Maps (Street View)': {
    es: 'Difuminar su casa en Google Maps (Street View)',
    vi: 'Làm mờ nhà bạn trên Google Maps (Street View)',
  },
  'Open Street View of your home in Google Maps, click “Report a Problem” in the bottom right and choose your home. Google asks for proof of address, such as a utility bill with your name blacked out, reviews the request, and the blur is permanent.': {
    es: 'Abra la vista de Street View de su casa en Google Maps, haga clic en la opción para informar de un problema, abajo a la derecha, y elija su casa. Google pide un comprobante de domicilio, como una factura de servicios con su nombre tachado, revisa la solicitud, y el difuminado es permanente.',
    vi: 'Mở hình ảnh Street View của nhà bạn trên Google Maps, bấm vào mục báo cáo sự cố ở góc dưới bên phải và chọn nhà của bạn. Google yêu cầu giấy tờ chứng minh địa chỉ, chẳng hạn hóa đơn điện nước đã che tên bạn, sẽ xem xét yêu cầu, và phần làm mờ là vĩnh viễn.',
  },
  'Google Maps Help: Blur Street View imagery': {
    es: 'Ayuda de Google Maps: difuminar imágenes de Street View',
    vi: 'Trợ giúp Google Maps: làm mờ hình ảnh Street View',
  },
  'Find your address or phone number in Search': {
    es: 'Encontrar su dirección o su teléfono en el buscador',
    vi: 'Tìm địa chỉ hoặc số điện thoại của bạn trên Google Tìm kiếm',
  },
  'Google’s Results about you tool finds Search results that show your home address, phone number or email address, and lets you ask for each one to be removed. It can also alert you when new ones appear.': {
    es: 'La herramienta Results about you de Google encuentra resultados de búsqueda que muestran su dirección, su teléfono o su correo electrónico, y le permite pedir que se quite cada uno. También puede avisarle cuando aparezcan otros nuevos.',
    vi: 'Công cụ Results about you của Google tìm các kết quả tìm kiếm có địa chỉ nhà, số điện thoại hoặc địa chỉ email của bạn, và cho phép bạn yêu cầu gỡ từng kết quả. Công cụ cũng có thể báo cho bạn khi có kết quả mới.',
  },
  'Results about you': { es: 'Results about you (resultados sobre usted)', vi: 'Results about you (kết quả về bạn)' },
  'Remove other personal information from Search': {
    es: 'Quitar otros datos personales del buscador',
    vi: 'Gỡ các thông tin cá nhân khác khỏi Google Tìm kiếm',
  },
  'For ID numbers, bank or card numbers, images of your signature or ID, private records or doxxing, send Google a removal request with the URL of each page. Google can only remove the result from Search; the page stays on the website.': {
    es: 'Para números de identificación, números de cuenta bancaria o de tarjeta, imágenes de su firma o de su identificación, registros privados o doxxing (publicar sus datos para hacerle daño), envíe a Google una solicitud de eliminación con la URL de cada página. Google solo puede quitar el resultado del buscador; la página sigue en el sitio web.',
    vi: 'Với số giấy tờ tùy thân, số tài khoản ngân hàng hoặc số thẻ, hình chữ ký hay giấy tờ tùy thân, hồ sơ riêng tư hoặc doxxing (công khai thông tin của bạn để gây hại), hãy gửi Google yêu cầu gỡ bỏ kèm URL của từng trang. Google chỉ gỡ được kết quả khỏi Google Tìm kiếm; trang đó vẫn còn trên trang web.',
  },
  'Google Search Help: Remove my private info': {
    es: 'Ayuda de la Búsqueda de Google: quitar mi información privada',
    vi: 'Trợ giúp Google Tìm kiếm: gỡ thông tin riêng tư của tôi',
  },
  'Turn off personalized ads': { es: 'Desactivar los anuncios personalizados', vi: 'Tắt quảng cáo được cá nhân hóa' },
  'Sign in, open My Ad Center and select Off next to Personalized ads. Google still shows ads, but they are no longer based on your saved info and activity.': {
    es: 'Inicie sesión, abra My Ad Center (Mi Centro de anuncios) y desactive la opción de anuncios personalizados. Google sigue mostrando anuncios, pero ya no se basan en su información y su actividad guardadas.',
    vi: 'Đăng nhập, mở My Ad Center (Trung tâm quảng cáo của tôi) và tắt mục quảng cáo được cá nhân hóa. Google vẫn hiển thị quảng cáo, nhưng không còn dựa trên thông tin và hoạt động đã lưu của bạn.',
  },
  'My Ad Center': { es: 'My Ad Center (Mi Centro de anuncios)', vi: 'My Ad Center (Trung tâm quảng cáo của tôi)' },
  'Turn off Web & App Activity, or auto-delete it': {
    es: 'Desactivar la Actividad en la Web y en Aplicaciones, o borrarla automáticamente',
    vi: 'Tắt Hoạt động trên web và ứng dụng, hoặc tự động xóa',
  },
  'In your Google Account’s activity controls, turn off Web & App Activity, and choose to delete past activity at the same time if you want. Or keep it on and set Auto-delete, so Google only keeps activity for the period you pick.': {
    es: 'En los controles de actividad de su cuenta de Google, desactive la Actividad en la Web y en Aplicaciones y, si quiere, elija borrar al mismo tiempo la actividad anterior. O déjela activada y configure el borrado automático, para que Google solo guarde la actividad durante el plazo que usted elija.',
    vi: 'Trong mục kiểm soát hoạt động của Tài khoản Google, tắt Hoạt động trên web và ứng dụng, và nếu muốn thì chọn xóa luôn hoạt động trước đây. Hoặc giữ nguyên và bật tự động xóa, để Google chỉ giữ hoạt động trong khoảng thời gian bạn chọn.',
  },
  'Google activity controls': { es: 'Controles de actividad de Google', vi: 'Kiểm soát hoạt động của Google' },
  'Pause YouTube watch and search history': {
    es: 'Pausar el historial de reproducciones y de búsquedas de YouTube',
    vi: 'Tạm dừng nhật ký xem và nhật ký tìm kiếm trên YouTube',
  },
  'In My Activity, open YouTube History, go to the Controls tab and turn it off. Videos you watch and your YouTube searches stop being saved; past history can be deleted on the same page.': {
    es: 'En Mi actividad, abra el historial de YouTube, vaya a la pestaña de controles y desactívelo. Dejan de guardarse los videos que ve y sus búsquedas en YouTube; el historial anterior se puede borrar en la misma página.',
    vi: 'Trong Hoạt động của tôi, mở nhật ký YouTube, vào thẻ kiểm soát và tắt đi. Video bạn xem và nội dung bạn tìm trên YouTube sẽ không còn được lưu; nhật ký cũ có thể xóa ngay trên trang đó.',
  },
  'YouTube History in My Activity': { es: 'Historial de YouTube en Mi actividad', vi: 'Nhật ký YouTube trong Hoạt động của tôi' },
  'Turn off Google Maps Timeline': { es: 'Desactivar Cronología de Google Maps', vi: 'Tắt Dòng thời gian của Google Maps' },
  'Timeline saves the places you go and the routes you take. Turn it off in the Timeline section of your Google Account, and delete past visits in the Google Maps app on each phone, because the data is kept on the phone.': {
    es: 'Cronología guarda los lugares a los que va y las rutas que toma. Desactívela en la sección Cronología de su cuenta de Google y borre las visitas anteriores en la app de Google Maps de cada teléfono, porque los datos se guardan en el teléfono.',
    vi: 'Dòng thời gian lưu những nơi bạn đến và các tuyến đường bạn đi. Tắt tính năng này trong mục Dòng thời gian của Tài khoản Google, và xóa các lượt ghé thăm cũ trong ứng dụng Google Maps trên từng điện thoại, vì dữ liệu được lưu trên điện thoại.',
  },
  'Timeline settings in your Google Account': {
    es: 'Ajustes de Cronología en su cuenta de Google',
    vi: 'Cài đặt Dòng thời gian trong Tài khoản Google',
  },
  // More places to opt out
  'Credit freeze': { es: 'Congelación del crédito', vi: 'Đóng băng hồ sơ tín dụng' },
  'A freeze is not an opt-out, it is a lock: nobody, you included, can open new credit in your name until you lift it yourself, which you do before you apply for credit. The FTC says it costs nothing to place or lift; freeze at each bureau separately, including TransUnion at transunion.com (its site blocked our automated checks, so we do not link it).': {
    es: 'Una congelación no es darse de baja, es un candado: nadie, ni siquiera usted, puede abrir un crédito nuevo a su nombre hasta que usted mismo la levante, cosa que hace antes de solicitar un crédito. Según la FTC, ponerla y levantarla no cuesta nada; congele su expediente en cada agencia por separado, incluida TransUnion en transunion.com (su sitio bloqueó nuestras comprobaciones automáticas, así que no lo enlazamos).',
    vi: 'Đóng băng không phải là từ chối chia sẻ dữ liệu, mà là khóa lại: không ai, kể cả bạn, mở được khoản tín dụng mới đứng tên bạn cho đến khi chính bạn mở khóa, việc bạn làm trước khi xin vay hay mở thẻ. Theo FTC, đóng băng và mở khóa đều không mất phí; hãy đóng băng riêng ở từng công ty báo cáo tín dụng, kể cả TransUnion tại transunion.com (trang này chặn việc kiểm tra tự động của chúng tôi, nên chúng tôi không đặt liên kết).',
  },
  'Equifax security freeze': { es: 'Congelación de seguridad en Equifax', vi: 'Đóng băng bảo mật tại Equifax' },
  'Experian security freeze': { es: 'Congelación de seguridad en Experian', vi: 'Đóng băng bảo mật tại Experian' },
  'Innovis security freeze': { es: 'Congelación de seguridad en Innovis', vi: 'Đóng băng bảo mật tại Innovis' },
  'FTC: Credit freezes and fraud alerts': {
    es: 'FTC: congelaciones de crédito y alertas de fraude',
    vi: 'FTC: đóng băng tín dụng và cảnh báo gian lận',
  },
  'Phone carriers': { es: 'Compañías telefónicas', vi: 'Nhà mạng điện thoại' },
  'Verizon’s Custom Experience (based on the websites and apps you use) and AT&T’s Personalized ad program are on unless you opt out in your account’s privacy settings; Verizon also takes opt-outs at 866-211-0874 (press 2). T-Mobile’s Privacy Dashboard lets you tell it to stop using your data for advertising.': {
    es: 'Custom Experience de Verizon (basado en los sitios web y las apps que usa) y el programa de anuncios Personalized de AT&T están activados a menos que se dé de baja en los ajustes de privacidad de su cuenta; Verizon también acepta bajas en el 866-211-0874 (marque 2). El Privacy Dashboard (panel de privacidad) de T-Mobile le permite pedir que dejen de usar sus datos para publicidad.',
    vi: 'Chương trình Custom Experience của Verizon (dựa trên các trang web và ứng dụng bạn dùng) và chương trình quảng cáo Personalized của AT&T luôn bật trừ khi bạn từ chối trong cài đặt quyền riêng tư của tài khoản; Verizon cũng nhận yêu cầu từ chối qua số 866-211-0874 (bấm phím 2). Privacy Dashboard (bảng quyền riêng tư) của T-Mobile cho phép bạn yêu cầu ngừng dùng dữ liệu của bạn cho quảng cáo.',
  },
  'Verizon Custom Experience FAQ (how to opt out)': {
    es: 'Preguntas frecuentes de Verizon Custom Experience (cómo darse de baja)',
    vi: 'Câu hỏi thường gặp về Verizon Custom Experience (cách từ chối)',
  },
  'AT&T privacy choices (sign in)': {
    es: 'Opciones de privacidad de AT&T (requiere iniciar sesión)',
    vi: 'Lựa chọn quyền riêng tư của AT&T (cần đăng nhập)',
  },
  'T-Mobile Privacy Dashboard': { es: 'Privacy Dashboard de T-Mobile', vi: 'Privacy Dashboard của T-Mobile' },
  'Samsung smart TVs': { es: 'Televisores inteligentes Samsung', vi: 'TV thông minh Samsung' },
  'If you agreed to Viewing Information Services when you set up the TV, it uses Automatic Content Recognition to record what you watch. You can turn it off at any time in the TV’s Settings menu.': {
    es: 'Si aceptó Viewing Information Services (servicios de información de visualización) al configurar el televisor, este usa Automatic Content Recognition (reconocimiento automático de contenido) para registrar lo que ve. Puede desactivarlo en cualquier momento en el menú de ajustes del televisor.',
    vi: 'Nếu bạn đã đồng ý với Viewing Information Services (dịch vụ thông tin xem) khi cài đặt TV, TV sẽ dùng Automatic Content Recognition (nhận dạng nội dung tự động) để ghi lại những gì bạn xem. Bạn có thể tắt tính năng này bất cứ lúc nào trong menu cài đặt của TV.',
  },
  'Samsung: Automatic Content Recognition': {
    es: 'Samsung: reconocimiento automático de contenido',
    vi: 'Samsung: nhận dạng nội dung tự động',
  },
  'Microsoft and Bing ads': { es: 'Anuncios de Microsoft y Bing', vi: 'Quảng cáo của Microsoft và Bing' },
  'Sign in to your Microsoft account’s ad settings and turn off personalized ads. Microsoft still shows ads, but not ones based on the searches, purchases and other activity it has collected.': {
    es: 'Inicie sesión en los ajustes de anuncios de su cuenta de Microsoft y desactive los anuncios personalizados. Microsoft sigue mostrando anuncios, pero no basados en las búsquedas, compras y demás actividad que ha recopilado.',
    vi: 'Đăng nhập vào cài đặt quảng cáo của tài khoản Microsoft và tắt quảng cáo được cá nhân hóa. Microsoft vẫn hiển thị quảng cáo, nhưng không dựa trên các lượt tìm kiếm, giao dịch mua và hoạt động khác mà họ đã thu thập.',
  },
  'Microsoft ad settings': { es: 'Ajustes de anuncios de Microsoft', vi: 'Cài đặt quảng cáo của Microsoft' },
  'Blur your house in Apple Maps (Look Around)': {
    es: 'Difuminar su casa en Apple Maps (Look Around)',
    vi: 'Làm mờ nhà bạn trên Apple Maps (Look Around)',
  },
  'Apple blurs faces and license plates in Look Around. To ask Apple to blur your house too, email the address on its image collection page.': {
    es: 'Apple difumina las caras y las placas de los vehículos en Look Around. Para pedir que también difumine su casa, escriba a la dirección de correo que aparece en su página sobre la recopilación de imágenes.',
    vi: 'Apple làm mờ khuôn mặt và biển số xe trong Look Around. Để yêu cầu Apple làm mờ cả nhà bạn, hãy gửi email đến địa chỉ ghi trên trang thu thập hình ảnh của họ.',
  },
  'Apple Maps Image Collection': {
    es: 'Recopilación de imágenes de Apple Maps',
    vi: 'Thu thập hình ảnh của Apple Maps',
  },
  'Payments set to Public or Friends show the names and the note. In the app, go to the Me tab, tap the Settings gear, then Privacy, and choose Private; the same menu can hide all your past payments.': {
    es: 'Los pagos marcados como públicos o para amigos muestran los nombres y la nota. En la app, vaya a la pestaña Me (Yo), toque el engranaje de ajustes, luego Privacy (Privacidad), y elija Private (Privado); en el mismo menú puede ocultar todos sus pagos anteriores.',
    vi: 'Các khoản thanh toán để chế độ công khai hoặc bạn bè sẽ hiện tên và ghi chú. Trong ứng dụng, vào thẻ Me (Tôi), chạm vào biểu tượng bánh răng cài đặt, rồi Privacy (Quyền riêng tư), và chọn Private (Riêng tư); cũng trong menu đó bạn có thể ẩn mọi khoản thanh toán trước đây.',
  },
  Venmo: { es: 'Venmo', vi: 'Venmo' },
  Strava: { es: 'Strava', vi: 'Strava' },
  'Venmo Help: Changing payment privacy': {
    es: 'Ayuda de Venmo: cambiar la privacidad de los pagos',
    vi: 'Trợ giúp Venmo: thay đổi quyền riêng tư của khoản thanh toán',
  },
  'In Settings, Privacy Controls, Map Visibility, enter your home address to hide the part of any activity that starts or ends near it, or hide the start and end of every activity. Strava warns this does not make a hidden place impossible to work out.': {
    es: 'En Settings (Ajustes), Privacy Controls (Controles de privacidad), Map Visibility (Visibilidad del mapa), escriba la dirección de su casa para ocultar el tramo de cualquier actividad que empiece o termine cerca, u oculte el inicio y el final de todas las actividades. Strava advierte que esto no impide del todo que alguien deduzca un lugar oculto.',
    vi: 'Trong Settings (Cài đặt), Privacy Controls (Kiểm soát quyền riêng tư), Map Visibility (Hiển thị bản đồ), nhập địa chỉ nhà để ẩn đoạn của mọi hoạt động bắt đầu hoặc kết thúc gần đó, hoặc ẩn điểm đầu và điểm cuối của mọi hoạt động. Strava lưu ý rằng việc này không khiến người khác hoàn toàn không thể đoán ra nơi đã ẩn.',
  },
  'Strava Support: Edit your map visibility': {
    es: 'Ayuda de Strava: editar la visibilidad del mapa',
    vi: 'Hỗ trợ Strava: chỉnh hiển thị bản đồ',
  },

  // ---- /opt-out: Ask an AI assistant to do it for you (section and the prompt, aiOptOutPrompt) ----
  // The prompt speaks as the visitor ("me") to the assistant (tú / bạn).
  'Ask an AI assistant to do it for you': {
    es: 'Pídale a un asistente de IA que lo haga por usted',
    vi: 'Nhờ trợ lý AI làm thay bạn',
  },
  'Opting out by hand takes a while. You can copy the prompt below, paste it into a chat with your AI assistant (Muse, ChatGPT, Claude or another one), answer its questions, and let it work through the list.': {
    es: 'Darse de baja a mano lleva tiempo. Puede copiar las instrucciones de abajo, pegarlas en un chat con su asistente de IA (Muse, ChatGPT, Claude u otro), responder a sus preguntas y dejar que avance por la lista.',
    vi: 'Tự gỡ tên bằng tay mất khá nhiều thời gian. Bạn có thể sao chép lời nhắc bên dưới, dán vào một cuộc trò chuyện với trợ lý AI của bạn (Muse, ChatGPT, Claude hoặc trợ lý khác), trả lời các câu hỏi của nó, rồi để nó lần lượt làm hết danh sách.',
  },
  'Some steps stay with you: anything that needs your own click, an email confirmation, a phone verification, a CAPTCHA or a password. The prompt tells the assistant to hand those back to you with clear instructions, and to show you every email before it sends it.': {
    es: 'Algunos pasos le tocan a usted: todo lo que necesite su propio clic, una confirmación por correo electrónico, una verificación por teléfono, un CAPTCHA o una contraseña. Las instrucciones le piden al asistente que le devuelva esos pasos con indicaciones claras y que le muestre cada correo antes de enviarlo.',
    vi: 'Một số bước vẫn phải do bạn tự làm: mọi việc cần chính bạn bấm, xác nhận qua email, xác minh qua điện thoại, giải CAPTCHA hoặc nhập mật khẩu. Lời nhắc yêu cầu trợ lý giao lại những bước đó cho bạn kèm hướng dẫn rõ ràng, và cho bạn xem từng email trước khi gửi.',
  },
  'Copy the prompt': { es: 'Copiar las instrucciones', vi: 'Sao chép lời nhắc' },
  'Prompt for your AI assistant': { es: 'Instrucciones para su asistente de IA', vi: 'Lời nhắc cho trợ lý AI của bạn' },
  'Please help me opt out of people-search sites and other places that collect and share my personal data. The list below comes from {url} (routes checked {date}). If you can open web pages, read that page for the full details.': {
    es: 'Ayúdame a darme de baja de los sitios de búsqueda de personas y de otros lugares que recopilan y comparten mis datos personales. La lista de abajo viene de {url} (vías revisadas el {date}). Si puedes abrir páginas web, lee esa página para ver todos los detalles.',
    vi: 'Hãy giúp tôi gỡ tên khỏi các trang tra cứu thông tin cá nhân và những nơi khác thu thập và chia sẻ dữ liệu cá nhân của tôi. Danh sách dưới đây lấy từ {url} (các cách gỡ được kiểm tra ngày {date}). Nếu bạn mở được trang web, hãy đọc trang đó để biết đầy đủ chi tiết.',
  },
  'BEFORE YOU START': { es: 'ANTES DE EMPEZAR', vi: 'TRƯỚC KHI BẮT ĐẦU' },
  'Ask me for my full legal name and for the email address replies should go to.': {
    es: 'Pregúntame mi nombre legal completo y la dirección de correo electrónico a la que deben llegar las respuestas.',
    vi: 'Hãy hỏi tôi họ tên đầy đủ theo giấy tờ và địa chỉ email để nhận thư trả lời.',
  },
  'Ask whether I already know the URL of my listing on any of these sites, or offer to search for it. Show me each listing you find and use it only after I confirm it is mine.': {
    es: 'Pregúntame si ya conozco la URL de mi ficha en alguno de estos sitios, u ofrécete a buscarla. Muéstrame cada ficha que encuentres y úsala solo después de que yo confirme que es mía.',
    vi: 'Hãy hỏi tôi đã biết URL trang hồ sơ của tôi trên trang nào trong số này chưa, hoặc đề nghị tìm giúp. Cho tôi xem từng trang hồ sơ bạn tìm thấy và chỉ dùng sau khi tôi xác nhận đó đúng là của tôi.',
  },
  RULES: { es: 'REGLAS', vi: 'QUY TẮC' },
  'Never invent personal details. Never guess an email address or a listing URL: use only the addresses and links in this list, or ones I give you.': {
    es: 'Nunca inventes datos personales. Nunca adivines una dirección de correo electrónico ni la URL de una ficha: usa solo las direcciones y los enlaces de esta lista, o los que yo te dé.',
    vi: 'Không bao giờ bịa thông tin cá nhân. Không bao giờ đoán địa chỉ email hay URL trang hồ sơ: chỉ dùng các địa chỉ và đường liên kết trong danh sách này, hoặc những gì tôi đưa cho bạn.',
  },
  'Never pay for anything, never start a trial or a subscription, and never delete an account. If a route asks for money, stop and tell me.': {
    es: 'Nunca pagues nada, nunca empieces una prueba ni una suscripción y nunca elimines una cuenta. Si alguna vía pide dinero, detente y avísame.',
    vi: 'Không bao giờ trả tiền cho bất cứ thứ gì, không đăng ký dùng thử hay gói thuê bao, và không bao giờ xóa tài khoản. Nếu cách gỡ nào đòi tiền, hãy dừng lại và báo tôi.',
  },
  'Draft every email from the format below and keep the email itself in English. Show me each email before you send it, and send nothing until I say yes.': {
    es: 'Redacta cada correo con el formato de abajo y deja el correo mismo en inglés. Muéstrame cada correo antes de enviarlo y no envíes nada hasta que yo diga que sí.',
    vi: 'Soạn mọi email theo mẫu bên dưới và giữ nguyên nội dung email bằng tiếng Anh. Cho tôi xem từng email trước khi gửi, và không gửi gì cho đến khi tôi đồng ý.',
  },
  'Steps that need my own click, an email confirmation, a phone verification, a CAPTCHA or a password stay with me. Hand them back to me with the exact step and the link.': {
    es: 'Los pasos que necesiten mi propio clic, una confirmación por correo electrónico, una verificación por teléfono, un CAPTCHA o una contraseña me tocan a mí. Devuélvemelos con el paso exacto y el enlace.',
    vi: 'Những bước cần chính tôi bấm, xác nhận qua email, xác minh qua điện thoại, giải CAPTCHA hoặc nhập mật khẩu thì để tôi làm. Hãy giao lại cho tôi kèm bước cụ thể và đường liên kết.',
  },
  'Never tell me an opt-out worked when the request is only sent and waiting.': {
    es: 'Nunca me digas que una baja funcionó cuando la solicitud solo está enviada y en espera.',
    vi: 'Không bao giờ nói với tôi là đã gỡ tên thành công khi yêu cầu mới chỉ được gửi đi và đang chờ.',
  },
  'HOW TO WORK': { es: 'CÓMO TRABAJAR', vi: 'CÁCH LÀM' },
  'Go through the list in order. For each item, report one of: done; sent and waiting; needs me (with the exact step and link); could not be done (with the reason).': {
    es: 'Recorre la lista en orden. Para cada punto, informa una de estas opciones: hecho; enviado y en espera; me necesita (con el paso exacto y el enlace); no se pudo hacer (con el motivo).',
    vi: 'Làm lần lượt theo thứ tự danh sách. Với mỗi mục, báo một trong các kết quả: đã xong; đã gửi, đang chờ; cần tôi làm (kèm bước cụ thể và đường liên kết); không làm được (kèm lý do).',
  },
  'If you cannot send email or open web pages yourself, give me the finished email or the exact steps for each item instead.': {
    es: 'Si no puedes enviar correos ni abrir páginas web por tu cuenta, dame en su lugar el correo terminado o los pasos exactos para cada punto.',
    vi: 'Nếu bạn không tự gửi email hay mở trang web được, hãy đưa tôi email đã soạn xong hoặc các bước cụ thể cho từng mục.',
  },
  'At the end, give me a short checklist: what is done, what is waiting, and what I still have to do myself.': {
    es: 'Al final, dame una lista breve: qué está hecho, qué está en espera y qué me queda por hacer a mí.',
    vi: 'Cuối cùng, hãy cho tôi một danh sách kiểm tra ngắn: việc gì đã xong, việc gì đang chờ, và việc gì tôi vẫn phải tự làm.',
  },
  'EMAIL FORMAT (KEEP IT IN ENGLISH)': { es: 'FORMATO DEL CORREO (DÉJALO EN INGLÉS)', vi: 'MẪU EMAIL (GIỮ NGUYÊN TIẾNG ANH)' },
  'Leave out the “My listing” line when there is no listing URL.': {
    es: 'Quita la línea “My listing” cuando no haya URL de la ficha.',
    vi: 'Bỏ dòng “My listing” khi không có URL trang hồ sơ.',
  },
  'This format is for the people-search sites. For any other email in the list, write a short, plain request in English and show it to me first.': {
    es: 'Este formato es para los sitios de búsqueda de personas. Para cualquier otro correo de la lista, escribe una solicitud breve y sencilla en inglés y muéstramela primero.',
    vi: 'Mẫu này dành cho các trang tra cứu thông tin cá nhân. Với email nào khác trong danh sách, hãy viết một yêu cầu ngắn gọn, đơn giản bằng tiếng Anh và cho tôi xem trước.',
  },
  'THE LIST': { es: 'LA LISTA', vi: 'DANH SÁCH' },
  'People-search sites': { es: 'Sitios de búsqueda de personas', vi: 'Các trang tra cứu thông tin cá nhân' },
  'Email: {email}': { es: 'Correo: {email}', vi: 'Email: {email}' },
  'Web form: {url}': { es: 'Formulario web: {url}', vi: 'Biểu mẫu web: {url}' },
  'Phone: {phone}': { es: 'Teléfono: {phone}', vi: 'Điện thoại: {phone}' },

  // ---- /opt-out: Google, Refresh Outdated Content (GOOGLE_OPT_OUTS) ----
  'Refresh a result that is out of date': {
    es: 'Actualizar un resultado desactualizado',
    vi: 'Cập nhật một kết quả đã lỗi thời',
  },
  'If the page itself has already changed or been taken down but Google still shows the old version, ask Google to refresh it with its Refresh Outdated Content tool. Enter the URL of the page.': {
    es: 'Si la página ya cambió o se quitó, pero Google todavía muestra la versión anterior, pídale a Google que la actualice con su herramienta Refresh Outdated Content (actualizar contenido desactualizado). Escriba la URL de la página.',
    vi: 'Nếu bản thân trang đã thay đổi hoặc đã bị gỡ nhưng Google vẫn hiển thị phiên bản cũ, hãy yêu cầu Google cập nhật bằng công cụ Refresh Outdated Content (cập nhật nội dung lỗi thời). Nhập URL của trang đó.',
  },
  'Google: Refresh Outdated Content': {
    es: 'Google: Refresh Outdated Content (actualizar contenido desactualizado)',
    vi: 'Google: Refresh Outdated Content (cập nhật nội dung lỗi thời)',
  },

  // ---- /opt-out: Start here and the findings list (startHereSection; tracker.js has its own L10N) ----
  'Start here: find your own listings': {
    es: 'Empiece aquí: encuentre sus propias fichas',
    vi: 'Bắt đầu từ đây: tìm hồ sơ của chính bạn',
  },
  'Before you ask anyone to remove anything, find out where you are listed. Search for each of these on its own, in a search engine and on the people-search sites below:': {
    es: 'Antes de pedirle a nadie que quite algo, averigüe dónde aparece. Busque cada uno de estos datos por separado, en un buscador y en los sitios de búsqueda de personas que aparecen abajo:',
    vi: 'Trước khi yêu cầu ai gỡ bất cứ thứ gì, hãy tìm xem thông tin của bạn đang xuất hiện ở đâu. Tìm từng mục dưới đây riêng lẻ, trên công cụ tìm kiếm và trên các trang tra cứu thông tin cá nhân được liệt kê bên dưới:',
  },
  'Your full name and your city': { es: 'Su nombre completo y su ciudad', vi: 'Họ tên đầy đủ và thành phố của bạn' },
  'Your home address, in quotes': { es: 'Su dirección, entre comillas', vi: 'Địa chỉ nhà của bạn, đặt trong dấu ngoặc kép' },
  'Usernames you have used, including old ones': {
    es: 'Los nombres de usuario que ha usado, también los antiguos',
    vi: 'Các tên người dùng bạn từng dùng, kể cả tên cũ',
  },
  'Your email addresses': { es: 'Sus direcciones de correo electrónico', vi: 'Các địa chỉ email của bạn' },
  'Phone numbers you have had, including old ones': {
    es: 'Los números de teléfono que ha tenido, también los antiguos',
    vi: 'Các số điện thoại bạn từng dùng, kể cả số cũ',
  },
  '<strong>A username match is only a lead.</strong> Other people use the same names. Check that a profile is really yours before you treat it as yours.': {
    es: '<strong>Que coincida un nombre de usuario es solo una pista.</strong> Otras personas usan los mismos nombres. Compruebe que un perfil es realmente suyo antes de tratarlo como suyo.',
    vi: '<strong>Trùng tên người dùng chỉ là một manh mối.</strong> Người khác cũng có thể dùng cùng tên. Hãy kiểm tra xem hồ sơ có thật sự là của bạn không trước khi coi đó là hồ sơ của mình.',
  },
  'When you find a listing, save its URL. That is the first item on your cleanup list, and the email builder below asks for it.': {
    es: 'Cuando encuentre una ficha, guarde su URL. Es lo primero de su lista de limpieza, y el generador de correos de abajo se la pide.',
    vi: 'Khi tìm thấy một hồ sơ, hãy lưu lại URL của nó. Đó là mục đầu tiên trong danh sách cần dọn dẹp, và công cụ soạn email bên dưới sẽ hỏi URL này.',
  },
  'Your findings list': { es: 'Su lista de hallazgos', vi: 'Danh sách những gì bạn tìm thấy' },
  'Note each listing as you find it. Each row’s next check is three months after the date you checked it, the same as the reminder at the end of this page.': {
    es: 'Anote cada ficha a medida que la encuentre. La próxima revisión de cada fila es tres meses después de la fecha en que la revisó, igual que el recordatorio al final de esta página.',
    vi: 'Ghi lại từng hồ sơ khi bạn tìm thấy. Lần kiểm tra tới của mỗi dòng là ba tháng sau ngày bạn kiểm tra, giống như lời nhắc ở cuối trang này.',
  },
  'This list is kept only in this browser, on this device. Nothing is sent to this site, and there is no account. Clearing this browser’s data for the site erases it.': {
    es: 'Esta lista se guarda solo en este navegador, en este dispositivo. No se envía nada a este sitio y no hay ninguna cuenta. Si borra los datos de este sitio en el navegador, la lista se borra.',
    vi: 'Danh sách này chỉ được lưu trong trình duyệt này, trên thiết bị này. Không có gì được gửi đến trang này, và không cần tài khoản. Xóa dữ liệu của trang này trong trình duyệt sẽ xóa danh sách.',
  },
  'The findings list needs JavaScript. You can keep the same notes on paper or in a spreadsheet: site, URL, data exposed, removal route and date checked.': {
    es: 'La lista de hallazgos necesita JavaScript. Puede anotar lo mismo en papel o en una hoja de cálculo: sitio, URL, datos expuestos, vía para quitarla y fecha de revisión.',
    vi: 'Danh sách này cần JavaScript. Bạn có thể ghi những thông tin tương tự ra giấy hoặc vào bảng tính: trang, URL, dữ liệu bị lộ, cách gỡ và ngày kiểm tra.',
  },
  Site: { es: 'Sitio', vi: 'Trang' },
  'URL of the listing <span class="optional">(optional)</span>': {
    es: 'URL de la ficha <span class="optional">(opcional)</span>',
    vi: 'URL của hồ sơ <span class="optional">(không bắt buộc)</span>',
  },
  'Data exposed <span class="optional">(optional)</span>': {
    es: 'Datos expuestos <span class="optional">(opcional)</span>',
    vi: 'Dữ liệu bị lộ <span class="optional">(không bắt buộc)</span>',
  },
  'For example: address, phone number, relatives.': {
    es: 'Por ejemplo: dirección, número de teléfono, familiares.',
    vi: 'Ví dụ: địa chỉ, số điện thoại, người thân.',
  },
  'Removal route <span class="optional">(optional)</span>': {
    es: 'Vía para quitarla <span class="optional">(opcional)</span>',
    vi: 'Cách gỡ <span class="optional">(không bắt buộc)</span>',
  },
  'For example: web form, email, Google removal request.': {
    es: 'Por ejemplo: formulario web, correo electrónico, solicitud de eliminación a Google.',
    vi: 'Ví dụ: biểu mẫu web, email, yêu cầu gỡ gửi Google.',
  },
  'Date checked': { es: 'Fecha de revisión', vi: 'Ngày kiểm tra' },
  'Add to my list': { es: 'Agregar a mi lista', vi: 'Thêm vào danh sách' },
  'Nothing on your list yet.': { es: 'Su lista todavía está vacía.', vi: 'Danh sách của bạn chưa có gì.' },

  // ---- /opt-out: Review your AI chat history (aiHistorySection) ----
  'Review your AI chat history': { es: 'Revise su historial de chats con IA', vi: 'Xem lại lịch sử trò chuyện với AI' },
  'If you ever pasted a password, an API key or another secret into a chat with an AI assistant, change the password or revoke the key first, before anything else.': {
    es: 'Si alguna vez pegó una contraseña, una clave de API u otro dato secreto en un chat con un asistente de IA, cambie la contraseña o revoque la clave primero, antes que nada.',
    vi: 'Nếu bạn từng dán mật khẩu, khóa API hay một thông tin bí mật khác vào cuộc trò chuyện với trợ lý AI, hãy đổi mật khẩu hoặc thu hồi khóa trước tiên, trước mọi việc khác.',
  },
  'Then deal with the conversations. Use the service’s own data export or privacy portal, not a third-party tool; ChatGPT’s data export is one example. Open the export on your own computer and read it there, then delete the chats you no longer want in the service itself.': {
    es: 'Después ocúpese de las conversaciones. Use la exportación de datos o el portal de privacidad del propio servicio, no una herramienta de terceros; la exportación de datos de ChatGPT es un ejemplo. Abra la exportación en su propia computadora y revísela allí; luego borre en el propio servicio los chats que ya no quiera.',
    vi: 'Sau đó hãy xử lý các cuộc trò chuyện. Dùng chức năng xuất dữ liệu hoặc cổng quyền riêng tư của chính dịch vụ đó, không dùng công cụ của bên thứ ba; chức năng xuất dữ liệu của ChatGPT là một ví dụ. Mở tệp xuất trên máy tính của bạn và đọc ở đó, rồi xóa ngay trong dịch vụ những cuộc trò chuyện bạn không muốn giữ.',
  },
  '<strong>Keep the export to yourself.</strong> Do not upload it anywhere, and keep it out of any folder an AI agent or coding assistant can read: it holds the same secrets you are cleaning up.': {
    es: '<strong>No comparta la exportación.</strong> No la suba a ningún sitio y manténgala fuera de cualquier carpeta que pueda leer un agente de IA o un asistente de programación: contiene los mismos secretos que está limpiando.',
    vi: '<strong>Giữ tệp xuất cho riêng bạn.</strong> Đừng tải lên bất cứ đâu, và đừng để trong thư mục mà một tác tử AI hay trợ lý lập trình có thể đọc: tệp đó chứa chính những bí mật bạn đang dọn dẹp.',
  },

  // ---- /opt-out: Ask companies what they deleted (askDeletedSection) ----
  'Ask companies what they deleted': { es: 'Pregunte a las empresas qué borraron', vi: 'Hỏi các công ty họ đã xóa những gì' },
  'For old accounts you can name, ask the company directly. Find its official privacy contact in its own privacy policy, not in an ad or a forum post, and ask three things: what data it deleted, what it still keeps, and why.': {
    es: 'Para las cuentas antiguas que recuerde, pregúntele directamente a la empresa. Busque su contacto oficial de privacidad en su propia política de privacidad, no en un anuncio ni en un foro, y pregunte tres cosas: qué datos borró, cuáles conserva todavía y por qué.',
    vi: 'Với những tài khoản cũ mà bạn nhớ tên, hãy hỏi thẳng công ty. Tìm đầu mối liên hệ chính thức về quyền riêng tư trong chính sách quyền riêng tư của họ, không tìm qua quảng cáo hay bài đăng trên diễn đàn, và hỏi ba điều: họ đã xóa dữ liệu nào, còn giữ dữ liệu nào, và vì sao.',
  },
  'Name a privacy law only if it covers you: the right to erasure under the EU’s GDPR, or the right to delete under California’s CCPA. Elsewhere, send a plain request.': {
    es: 'Mencione una ley de privacidad solo si le ampara: el derecho de supresión del RGPD (GDPR) de la UE, o el derecho a eliminar de la CCPA de California. En otros lugares, envíe una solicitud sencilla.',
    vi: 'Chỉ viện dẫn luật về quyền riêng tư nếu luật đó áp dụng cho bạn: quyền được xóa theo GDPR của EU, hoặc quyền yêu cầu xóa theo CCPA của California. Ở nơi khác, hãy gửi một yêu cầu đơn giản.',
  },
  'Keep proof that the company received your request: the sent email with its date, a confirmation number, or a screenshot of the form’s confirmation page.': {
    es: 'Guarde una prueba de que la empresa recibió su solicitud: el correo enviado con su fecha, un número de confirmación o una captura de la página de confirmación del formulario.',
    vi: 'Giữ bằng chứng rằng công ty đã nhận yêu cầu của bạn: email đã gửi kèm ngày gửi, mã xác nhận, hoặc ảnh chụp màn hình trang xác nhận của biểu mẫu.',
  },

  // ---- /opt-out: Deal with what is already exposed (exposedSection) ----
  'Deal with what is already exposed': { es: 'Qué hacer con lo que ya quedó expuesto', vi: 'Xử lý những gì đã bị lộ' },
  'Removal cuts down what can be found from now on. It does not reach copies that were already taken. For those, act at the account or at whoever issued the card or key:': {
    es: 'Quitar sus datos reduce lo que se puede encontrar de ahora en adelante. No alcanza a las copias que ya se hicieron. Para esas, actúe en la cuenta o ante quien emitió la tarjeta o la clave:',
    vi: 'Việc gỡ bỏ giúp giảm những gì có thể bị tìm thấy từ nay về sau. Nó không với tới các bản sao đã bị lấy đi. Với những bản sao đó, hãy xử lý tại tài khoản hoặc với bên đã cấp thẻ hay khóa:',
  },
  '<strong>A password or an API key:</strong> change the password, or revoke the key and issue a new one. Then check the account’s recent activity for sign-ins, purchases or changes you do not recognize.': {
    es: '<strong>Una contraseña o una clave de API:</strong> cambie la contraseña, o revoque la clave y emita una nueva. Después revise la actividad reciente de la cuenta en busca de inicios de sesión, compras o cambios que no reconozca.',
    vi: '<strong>Mật khẩu hoặc khóa API:</strong> đổi mật khẩu, hoặc thu hồi khóa và tạo khóa mới. Sau đó kiểm tra hoạt động gần đây của tài khoản xem có lần đăng nhập, giao dịch mua hay thay đổi nào bạn không nhận ra không.',
  },
  '<strong>A copy of your ID:</strong> ask the company that holds it what it is required to keep, and ask it to delete the copy where the law allows.': {
    es: '<strong>Una copia de su identificación:</strong> pregunte a la empresa que la tiene qué está obligada a conservar, y pídale que borre la copia cuando la ley lo permita.',
    vi: '<strong>Bản sao giấy tờ tùy thân:</strong> hỏi công ty đang giữ bản sao đó xem họ bắt buộc phải lưu giữ những gì, và yêu cầu họ xóa bản sao khi luật cho phép.',
  },
  '<strong>Payment cards:</strong> remove saved cards from shops and services you no longer use. If you suspect fraud, contact the card issuer through the number on your card or its official app, not through a link or number in a message.': {
    es: '<strong>Tarjetas de pago:</strong> quite las tarjetas guardadas en tiendas y servicios que ya no usa. Si sospecha un fraude, comuníquese con el emisor de la tarjeta por el número que aparece en ella o por su aplicación oficial, no por un enlace o número que le llegue en un mensaje.',
    vi: '<strong>Thẻ thanh toán:</strong> xóa các thẻ đã lưu ở cửa hàng và dịch vụ bạn không còn dùng. Nếu nghi ngờ gian lận, hãy liên hệ bên phát hành thẻ qua số điện thoại in trên thẻ hoặc ứng dụng chính thức của họ, không qua đường liên kết hay số điện thoại trong tin nhắn.',
  },

  // ---- /scams ----
  'Common scams, by medium': { es: 'Estafas comunes, por medio', vi: 'Các kiểu lừa đảo phổ biến, theo kênh' },
  'The same few tricks show up again and again: something urgent, a link or number to use right now, and a request for money, a code or a login. Here is what the common ones look like on each channel.': {
    es: 'Los mismos pocos trucos aparecen una y otra vez: algo urgente, un enlace o un número que hay que usar ya, y una petición de dinero, de un código o de sus datos de acceso. Así se ven los más comunes en cada canal.',
    vi: 'Vẫn chỉ vài mánh khóe xuất hiện lặp đi lặp lại: một chuyện khẩn cấp, một đường liên kết hay số điện thoại cần dùng ngay, và lời đòi tiền, mã xác minh hoặc thông tin đăng nhập. Dưới đây là cách các chiêu phổ biến xuất hiện trên từng kênh.',
  },
  'Do not click the link or call the number in the message. Go to the official site or number yourself, typed in or taken from the back of your card or a statement.': {
    es: 'No haga clic en el enlace ni llame al número del mensaje. Vaya usted mismo al sitio o número oficial, escribiéndolo a mano o tomándolo del reverso de su tarjeta o de un estado de cuenta.',
    vi: 'Đừng bấm vào đường liên kết hay gọi số điện thoại trong tin nhắn. Hãy tự vào trang web hoặc gọi số chính thức, bằng cách tự gõ địa chỉ hoặc lấy số ở mặt sau thẻ hay trên bản sao kê.',
  },
  'Text messages': { es: 'Mensajes de texto', vi: 'Tin nhắn văn bản' },
  '<strong>Package or delivery.</strong> “Your parcel is held” or “we could not deliver,” with a link to pay a small fee or update your address. Check tracking on the carrier’s own site, not through the link.': {
    es: '<strong>Paquete o entrega.</strong> “Su paquete está retenido” o “no pudimos entregarlo”, con un enlace para pagar una pequeña tarifa o actualizar su dirección. Consulte el rastreo en el sitio de la propia empresa de envíos, no a través del enlace.',
    vi: '<strong>Bưu kiện hoặc giao hàng.</strong> “Bưu kiện của bạn đang bị giữ” hoặc “chúng tôi không giao được hàng”, kèm đường liên kết để trả một khoản phí nhỏ hoặc cập nhật địa chỉ. Hãy kiểm tra tình trạng đơn hàng trên trang web chính thức của hãng vận chuyển, không qua đường liên kết đó.',
  },
  '<strong>Bank or fraud alert.</strong> A text says there is suspicious activity and asks you to click a link or call a number. The link leads to a fake login page; the number reaches the scammer.': {
    es: '<strong>Alerta del banco o de fraude.</strong> Un mensaje dice que hay actividad sospechosa y le pide que haga clic en un enlace o llame a un número. El enlace lleva a una página de inicio de sesión falsa; el número lo comunica con el estafador.',
    vi: '<strong>Cảnh báo từ ngân hàng hoặc cảnh báo gian lận.</strong> Một tin nhắn báo có hoạt động đáng ngờ và yêu cầu bạn bấm vào đường liên kết hoặc gọi một số điện thoại. Đường liên kết dẫn đến trang đăng nhập giả; số điện thoại thì nối máy với kẻ lừa đảo.',
  },
  '<strong>Unpaid toll.</strong> A text claims you owe a toll-road fee and threatens penalties unless you pay through a link. Check your toll account on the agency’s own site instead.': {
    es: '<strong>Peaje sin pagar.</strong> Un mensaje afirma que usted debe un peaje y amenaza con multas si no paga a través de un enlace. Revise mejor su cuenta de peajes en el sitio de la propia agencia.',
    vi: '<strong>Phí cầu đường chưa trả.</strong> Một tin nhắn nói bạn còn nợ phí đường cao tốc và đe dọa phạt nếu bạn không trả tiền qua đường liên kết. Thay vào đó, hãy kiểm tra tài khoản phí cầu đường trên trang web chính thức của cơ quan quản lý.',
  },
  '<strong>Job offer or wrong number.</strong> An unsolicited job offer with easy pay, or a friendly “wrong number” chat that turns into an investment or crypto tip. Both end with a request for money or personal details.': {
    es: '<strong>Oferta de trabajo o número equivocado.</strong> Una oferta de trabajo no solicitada con dinero fácil, o una conversación amistosa por un “número equivocado” que termina en un consejo de inversión o de criptomonedas. Ambas acaban con una petición de dinero o de datos personales.',
    vi: '<strong>Lời mời việc làm hoặc nhắn nhầm số.</strong> Một lời mời việc làm không mong muốn với thu nhập dễ dàng, hoặc một cuộc trò chuyện thân thiện do “nhắn nhầm số” rồi chuyển sang gợi ý đầu tư hay tiền mã hóa. Cả hai đều kết thúc bằng việc đòi tiền hoặc thông tin cá nhân.',
  },
  '<strong>What to do:</strong> {selfServe} Forward the text to <strong>7726</strong> (SPAM) and <a href="/report">file a report here</a>.': {
    es: '<strong>Qué hacer:</strong> {selfServe} Reenvíe el mensaje al <strong>7726</strong> (SPAM) y <a href="/report">envíe un reporte aquí</a>.',
    vi: '<strong>Nên làm gì:</strong> {selfServe} Chuyển tiếp tin nhắn đến <strong>7726</strong> (SPAM) và <a href="/report">gửi báo cáo tại đây</a>.',
  },
  '<h2 id="email">Email</h2>': {
    es: '<h2 id="email">Correo electrónico</h2>',
    vi: '<h2 id="email">Email</h2>',
  },
  '<strong>Phishing.</strong> A fake invoice, an account warning or a password-reset email you did not ask for, with a link to a page that looks like the real login. Check the sender’s actual address and do not sign in from the link.': {
    es: '<strong>Phishing (suplantación de identidad).</strong> Una factura falsa, un aviso sobre su cuenta o un correo para restablecer una contraseña que usted no pidió, con un enlace a una página que se parece al inicio de sesión real. Revise la dirección real del remitente y no inicie sesión desde el enlace.',
    vi: '<strong>Lừa đảo giả mạo (phishing).</strong> Một hóa đơn giả, một cảnh báo về tài khoản hoặc một email đặt lại mật khẩu mà bạn không hề yêu cầu, kèm đường liên kết đến trang trông giống trang đăng nhập thật. Hãy kiểm tra địa chỉ thật của người gửi và đừng đăng nhập từ đường liên kết đó.',
  },
  '<strong>Refund or reimbursement.</strong> An email says you are owed a refund, or were charged for something and should call to cancel. The “agent” then asks for remote access, bank details or for you to send back an “overpayment.”': {
    es: '<strong>Reembolso o devolución.</strong> Un correo dice que le deben un reembolso, o que le cobraron algo y debe llamar para cancelarlo. Luego el “agente” le pide acceso remoto, sus datos bancarios o que usted devuelva un “pago en exceso”.',
    vi: '<strong>Hoàn tiền hoặc bồi hoàn.</strong> Một email nói bạn được hoàn tiền, hoặc bạn đã bị tính phí cho thứ gì đó và cần gọi điện để hủy. Sau đó “nhân viên” đòi truy cập từ xa, thông tin ngân hàng, hoặc yêu cầu bạn gửi lại “khoản tiền trả thừa”.',
  },
  '<strong>What to do:</strong> {selfServe} Use your email app’s report-phishing or spam button.': {
    es: '<strong>Qué hacer:</strong> {selfServe} Use el botón para reportar phishing o spam de su aplicación de correo.',
    vi: '<strong>Nên làm gì:</strong> {selfServe} Dùng nút báo cáo lừa đảo giả mạo hoặc thư rác trong ứng dụng email của bạn.',
  },
  'Phone calls': { es: 'Llamadas telefónicas', vi: 'Cuộc gọi điện thoại' },
  '<strong>Bank or tech-support caller.</strong> Someone claiming to be your bank, a tech company or its fraud team asks you to read back a code sent to your phone, or to install software so they can “fix” something. Those codes and that access let them into your accounts.': {
    es: '<strong>Llamada del banco o de soporte técnico.</strong> Alguien que dice ser de su banco, de una empresa de tecnología o de su equipo antifraude le pide que le lea un código enviado a su teléfono, o que instale un programa para “arreglar” algo. Esos códigos y ese acceso les permiten entrar en sus cuentas.',
    vi: '<strong>Cuộc gọi tự xưng ngân hàng hoặc hỗ trợ kỹ thuật.</strong> Một người tự nhận là ngân hàng của bạn, một công ty công nghệ hay bộ phận chống gian lận của họ, yêu cầu bạn đọc lại mã được gửi tới điện thoại, hoặc cài phần mềm để họ “sửa” một lỗi nào đó. Những mã đó và quyền truy cập đó cho phép họ vào tài khoản của bạn.',
  },
  '<strong>Robocall “press 1.”</strong> A recorded message tells you to press a number to speak to someone or be removed from a list. Hang up without pressing anything; pressing a number can lead to more calls.': {
    es: '<strong>Llamada automática “oprima 1”.</strong> Un mensaje grabado le dice que oprima un número para hablar con alguien o para que lo saquen de una lista. Cuelgue sin oprimir nada; oprimir un número puede traerle más llamadas.',
    vi: '<strong>Cuộc gọi tự động “bấm phím 1”.</strong> Một tin nhắn ghi âm bảo bạn bấm một phím để nói chuyện với ai đó hoặc để được xóa khỏi danh sách. Hãy cúp máy mà không bấm gì; bấm phím có thể khiến bạn nhận thêm nhiều cuộc gọi.',
  },
  '<strong>Family emergency.</strong> A caller says a grandchild or relative is in trouble and needs money now, often asking you to keep it secret. Hang up and call that person, or another relative, on a number you already know.': {
    es: '<strong>Emergencia familiar.</strong> Alguien llama y dice que un nieto o un familiar está en problemas y necesita dinero ya, y a menudo le pide que lo mantenga en secreto. Cuelgue y llame a esa persona, o a otro familiar, a un número que usted ya conozca.',
    vi: '<strong>Người thân gặp chuyện khẩn cấp.</strong> Người gọi nói cháu hoặc người thân của bạn đang gặp rắc rối và cần tiền ngay, thường dặn bạn giữ bí mật. Hãy cúp máy và gọi cho chính người đó, hoặc một người thân khác, bằng số điện thoại bạn đã biết.',
  },
  '<strong>What to do:</strong> Hang up. Call back on the official number, not one the caller gave you. Never share a one-time code over the phone.': {
    es: '<strong>Qué hacer:</strong> Cuelgue. Vuelva a llamar al número oficial, no al que le dio quien llamó. Nunca comparta un código de un solo uso por teléfono.',
    vi: '<strong>Nên làm gì:</strong> Cúp máy. Gọi lại bằng số chính thức, không phải số mà người gọi đưa cho bạn. Không bao giờ chia sẻ mã dùng một lần qua điện thoại.',
  },
  'Social media and messaging apps': { es: 'Redes sociales y aplicaciones de mensajería', vi: 'Mạng xã hội và ứng dụng nhắn tin' },
  '<strong>Romance or investment.</strong> A new online friend or match builds trust over weeks, then needs money or wants you on an investment platform they recommend. Anyone you have not met in person who asks for money or crypto is a red flag.': {
    es: '<strong>Romance o inversión.</strong> Un nuevo amigo o pareja en línea se gana su confianza durante semanas y luego necesita dinero o quiere que usted entre en una plataforma de inversión que le recomienda. Que alguien a quien no conoce en persona le pida dinero o criptomonedas es una señal de alerta.',
    vi: '<strong>Hẹn hò hoặc đầu tư.</strong> Một người bạn hay người hẹn hò mới quen trên mạng tạo dựng lòng tin trong nhiều tuần, rồi cần tiền hoặc muốn bạn tham gia một nền tảng đầu tư do họ giới thiệu. Bất kỳ ai bạn chưa gặp trực tiếp mà hỏi xin tiền hay tiền mã hóa đều là dấu hiệu đáng ngờ.',
  },
  '<strong>Fake marketplace listing.</strong> A great deal on an item or rental, with pressure to pay a deposit before you see it, often by gift card, wire or payment app. Meet in person and see the item before paying.': {
    es: '<strong>Anuncio falso en un mercado en línea.</strong> Una gran oferta de un artículo o un alquiler, con presión para pagar un depósito antes de verlo, a menudo con tarjeta de regalo, transferencia o aplicación de pagos. Reúnase en persona y vea el artículo antes de pagar.',
    vi: '<strong>Tin rao bán giả trên chợ trực tuyến.</strong> Một món hàng hoặc chỗ thuê giá cực hời, kèm áp lực phải đặt cọc trước khi xem, thường bằng thẻ quà tặng, chuyển khoản hoặc ứng dụng chuyển tiền. Hãy gặp trực tiếp và xem món hàng trước khi trả tiền.',
  },
  '<strong>Hacked friend’s account.</strong> A message from a friend asks for money or for a code that was “sent to your phone by mistake.” Contact the friend another way before doing anything.': {
    es: '<strong>Cuenta de un amigo hackeada.</strong> Un mensaje de un amigo le pide dinero o un código que le “enviaron a su teléfono por error”. Comuníquese con su amigo por otra vía antes de hacer nada.',
    vi: '<strong>Tài khoản của bạn bè bị chiếm.</strong> Một tin nhắn từ bạn bè xin tiền hoặc xin mã mà họ nói đã “gửi nhầm vào điện thoại của bạn”. Hãy liên lạc với người bạn đó bằng cách khác trước khi làm bất cứ điều gì.',
  },
  '<strong>Giveaway or celebrity endorsement.</strong> A post or ad promises a prize or uses a famous name to promote an investment, then asks for a fee, your login or crypto. Real giveaways do not ask you to pay.': {
    es: '<strong>Sorteo o recomendación de una celebridad.</strong> Una publicación o un anuncio promete un premio o usa un nombre famoso para promocionar una inversión, y luego pide una tarifa, sus datos de acceso o criptomonedas. Los sorteos reales no le piden que pague.',
    vi: '<strong>Tặng quà hoặc người nổi tiếng quảng bá.</strong> Một bài đăng hay quảng cáo hứa hẹn giải thưởng hoặc mượn tên người nổi tiếng để quảng bá một khoản đầu tư, rồi đòi phí, thông tin đăng nhập hoặc tiền mã hóa. Chương trình tặng quà thật không bắt bạn trả tiền.',
  },
  '<strong>What to do:</strong> {selfServe} Report the account or post in the app.': {
    es: '<strong>Qué hacer:</strong> {selfServe} Reporte la cuenta o la publicación en la aplicación.',
    vi: '<strong>Nên làm gì:</strong> {selfServe} Báo cáo tài khoản hoặc bài đăng đó ngay trong ứng dụng.',
  },
  'Paper mail': { es: 'Correo en papel', vi: 'Thư giấy' },
  '<strong>Fake check.</strong> A check arrives with instructions to deposit it and send part of the money back or on to someone else. The check can bounce days later, and you owe the bank the full amount.': {
    es: '<strong>Cheque falso.</strong> Llega un cheque con instrucciones de depositarlo y devolver parte del dinero o enviárselo a otra persona. El cheque puede rebotar días después, y usted le debe al banco el monto total.',
    vi: '<strong>Séc giả.</strong> Một tấm séc được gửi đến kèm hướng dẫn nộp séc vào ngân hàng rồi chuyển lại một phần tiền hoặc chuyển tiếp cho người khác. Vài ngày sau séc có thể bị trả về, và bạn sẽ nợ ngân hàng cả số tiền đó.',
  },
  '<strong>Sweepstakes or lottery win.</strong> A letter says you won but must pay a fee or taxes up front to collect. Legitimate sweepstakes do not make you pay to receive a prize.': {
    es: '<strong>Premio de sorteo o lotería.</strong> Una carta dice que usted ganó, pero que debe pagar por adelantado una tarifa o impuestos para cobrar. Los sorteos legítimos no le hacen pagar para recibir un premio.',
    vi: '<strong>Trúng thưởng hoặc trúng xổ số.</strong> Một lá thư báo bạn đã trúng thưởng nhưng phải trả trước một khoản phí hoặc thuế mới nhận được. Các chương trình rút thăm hợp pháp không bắt bạn trả tiền để nhận giải.',
  },
  '<strong>Government impersonation.</strong> A letter that looks official demands payment or personal details, sometimes by gift card, wire or crypto. Look up the agency’s number yourself and call to confirm.': {
    es: '<strong>Suplantación del gobierno.</strong> Una carta de aspecto oficial exige un pago o datos personales, a veces con tarjeta de regalo, transferencia o criptomonedas. Busque usted mismo el número de la agencia y llame para confirmarlo.',
    vi: '<strong>Mạo danh cơ quan nhà nước.</strong> Một lá thư trông như thư chính thức đòi trả tiền hoặc thông tin cá nhân, đôi khi bằng thẻ quà tặng, chuyển khoản hoặc tiền mã hóa. Hãy tự tra số điện thoại của cơ quan đó và gọi để xác nhận.',
  },
  '<strong>What to do:</strong> Do not call the number or visit the site printed on the letter. Look up the agency or company yourself. For ordinary junk mail, see <a href="/junk-mail">how to cut down junk mail</a>.': {
    es: '<strong>Qué hacer:</strong> No llame al número ni visite el sitio impreso en la carta. Busque usted mismo a la agencia o empresa. Para el correo basura común, vea <a href="/junk-mail">cómo reducir el correo basura</a>.',
    vi: '<strong>Nên làm gì:</strong> Đừng gọi số điện thoại hay vào trang web in trên thư. Hãy tự tra thông tin của cơ quan hoặc công ty đó. Với thư quảng cáo rác thông thường, xem <a href="/junk-mail">cách giảm thư quảng cáo rác</a>.',
  },
  'QR codes and links': { es: 'Códigos QR y enlaces', vi: 'Mã QR và đường liên kết' },
  '<strong>Parking meters and signs.</strong> A sticker with a QR code placed over the real one leads to a fake payment page. Pay through the city’s official app or the meter itself.': {
    es: '<strong>Parquímetros y letreros.</strong> Una calcomanía con un código QR pegada encima del verdadero lleva a una página de pago falsa. Pague con la aplicación oficial de la ciudad o en el propio parquímetro.',
    vi: '<strong>Đồng hồ đỗ xe và biển báo.</strong> Một miếng dán có mã QR được dán đè lên mã thật sẽ dẫn đến trang trả tiền giả. Hãy trả tiền qua ứng dụng chính thức của thành phố hoặc ngay tại đồng hồ đỗ xe.',
  },
  '<strong>QR codes in mail or email.</strong> A code that opens a login or payment page. A code hides the web address until you open it. Treat it like any unexpected link.': {
    es: '<strong>Códigos QR en el correo postal o electrónico.</strong> Un código que abre una página de inicio de sesión o de pago. Un código oculta la dirección web hasta que usted lo abre. Trátelo como cualquier enlace inesperado.',
    vi: '<strong>Mã QR trong thư giấy hoặc email.</strong> Một mã mở ra trang đăng nhập hoặc trang trả tiền. Mã QR che giấu địa chỉ web cho đến khi bạn mở nó. Hãy cảnh giác như với bất kỳ đường liên kết bất ngờ nào.',
  },
  '<strong>What to do:</strong> Before entering anything, check the web address your phone shows. When in doubt, close it and go to the official site yourself.': {
    es: '<strong>Qué hacer:</strong> Antes de escribir nada, revise la dirección web que muestra su teléfono. Si tiene dudas, ciérrela y vaya usted mismo al sitio oficial.',
    vi: '<strong>Nên làm gì:</strong> Trước khi nhập bất cứ thông tin gì, hãy kiểm tra địa chỉ web mà điện thoại hiển thị. Nếu còn nghi ngờ, hãy đóng trang đó và tự vào trang web chính thức.',
  },
  'If you already responded': { es: 'Si ya respondió', vi: 'Nếu bạn đã lỡ phản hồi' },
  'Contact your bank or card company using the number on your card, change any password you entered, and report it to the <a href="https://reportfraud.ftc.gov/">FTC</a>. If scammers seem to know your address or relatives’ names, people-search sites are a common source; see <a href="/opt-out">how to opt out of them</a>.': {
    es: 'Comuníquese con su banco o con la compañía de su tarjeta usando el número que aparece en la tarjeta, cambie cualquier contraseña que haya escrito y repórtelo a la <a href="https://reportfraud.ftc.gov/">FTC</a>. Si los estafadores parecen conocer su dirección o los nombres de sus familiares, los sitios de búsqueda de personas son una fuente común; vea <a href="/opt-out">cómo darse de baja de ellos</a>.',
    vi: 'Hãy liên hệ ngân hàng hoặc công ty phát hành thẻ bằng số điện thoại in trên thẻ, đổi mọi mật khẩu bạn đã nhập, và báo cáo vụ việc cho <a href="https://reportfraud.ftc.gov/">FTC</a>. Nếu kẻ lừa đảo có vẻ biết địa chỉ hoặc tên người thân của bạn, các trang tra cứu thông tin cá nhân thường là nguồn thông tin của họ; xem <a href="/opt-out">cách gỡ tên khỏi các trang đó</a>.',
  },
  'This page collects no information. For spam texts, <a href="/report">file a report here</a> and forward the original to <strong>7726</strong>.': {
    es: 'Esta página no recopila ninguna información. Para los mensajes de spam, <a href="/report">envíe un reporte aquí</a> y reenvíe el original al <strong>7726</strong>.',
    vi: 'Trang này không thu thập thông tin nào. Với tin nhắn rác, hãy <a href="/report">gửi báo cáo tại đây</a> và chuyển tiếp tin nhắn gốc đến <strong>7726</strong>.',
  },
  'What common scams look like by text, email, phone, social media, paper mail and QR code, and what to do about each.': {
    es: 'Cómo se ven las estafas comunes por mensaje de texto, correo electrónico, teléfono, redes sociales, correo en papel y código QR, y qué hacer ante cada una.',
    vi: 'Các kiểu lừa đảo phổ biến qua tin nhắn, email, điện thoại, mạng xã hội, thư giấy và mã QR trông như thế nào, và nên làm gì với từng loại.',
  },
};

/** Proper names and other English this section keeps on translated pages (test/i18n.test.ts). */
export const KEEP_GUIDES: string[] = [
  // Laws, organizations, programs and products, named as they are in the US.
  'Fair Credit Reporting Act',
  'Association of National Advertisers',
  'Every Door Direct Mail',
  'Delete Request and Opt-out Platform',
  'California Privacy Protection Agency',
  'National Do Not Call Registry',
  'Network Advertising Initiative',
  'Digital Advertising Alliance',
  'Global Privacy Control',
  'Suppression Center',
  // Product and setting names on /opt-out, as each company labels them in English.
  'Results about you',
  'Have I Been Pwned',
  'Request Removal',
  'Refresh Outdated Content',
  // The English email format inside the AI assistant prompt on /opt-out
  // (AI_EMAIL_TEMPLATE; the emails go to US companies, so they stay English).
  'Request to suppress/remove my personal information',
  'Please suppress or remove my personal information from name search on',
  'Please confirm when this is done by replying to',
  'My name is',
  'My listing',
  'Thank you',
  'Subject',
  'Hello',
  // Literal labels printed on mail.
  'Current Resident',
  'Postal Customer',
];
