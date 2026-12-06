import { useState, useEffect } from 'react';
import { api } from '../../services/api';

// Справочная информация о сетевых портах
const PORTS_HELP_CONTENT = `<p>Раздел настройки сетевых портов представлен двумя таблицами. Верхняя таблица содержит внутренние порты коммутатора.   В нижней таблице собраны все пользовательские порты.  Порт в таблице может быть выбран для изменения параметров нажатием на соответствующую строку таблицы.  Для выбранного засветкой порта внизу таблицы отображаются поля с настройками. Для внутренних портов часть настроек недоступна для изменения (статус, скорость и режим).<br> Параметры порта под засветкой могут копироваться в другие порты в <strong><em>групповом режиме</em></strong>. Вход в групповой режим производится, если в левом столбце таблицы чекбоксом выбран хотя бы один порт назначения. Вход в режим сопровождается появлением внизу таблицы желтых полей слева от тех параметров, которые могут быть скопированы в выбранные порты.  Если флаг в чекбоксе параметра установлен, поле параметра меняет цвет с желтого на голубой - параметр выбран для копирования. Копирование выполняется по кнопке [Применить]. </p><p><strong><u>Status</u></strong><br> Включение/выключение порта коммутатора </p><p><strong><u>Speed-</u></strong><strong><u>Duplex</u></strong><br> Управление режимом порта 10/100/1000 или 10/100. Режим выбирается из выпадающего списка. Если в названии выбранного режима отсутствует слово forced, фактическая скорость соединения будет определяться с учетом возможностей подключаемого оборудования.  Если forced есть в названии, порт будет переведен в выбранный режим без согласования параметров с подключаемым оборудованием.<br> Для оптических портов автоматически выбирается режим 1000-FD </p><p><strong><u>Flow </u></strong><strong><u>Control</u></strong><br> Включение / выключение управления потоком для выбранного порта. Если управление потоком не поддерживается, выпадающий список недоступен. </p><p><strong><u>MDI/</u></strong><strong><u>MDIX</u></strong><br> Задает способ кроссирования пар для данного порта:<br> off = кроссирование выключено - пара 1-2 кабеля заведена на передачу, пара 3-6 на прием.<br> on = кроссирование производится портом автоматически на основе измерения параметров сигнала. </p><p><strong><u>Port Table (</u></strong><strong><u>ATU)</u></strong><br> Номер таблицы ATU (от 0 до 255), которая будет использоваться алгоритмом коммутатора для обработки пакетов, принятых через данный порт. </p><p><strong><u>ATU </u></strong><strong><u>tranlation</u></strong><br> Включение / выключение трансляции ATU для пакетов принятых данным портом. Если трансляция выключена, поиск MAC-адреса назначения и связанных с ним портов в таблице ATU не производится. При нормальной работе коммутатора трансляция ATU включена. </p><p><strong><u>Learning</u></strong><br> Включение / выключение обучения ATU адресами из пакетов принятых данным портом. При нормальной работе коммутатора обучение включено, динамические записи для MAC-адресов из поля SA принятых пакетов добавляются, а устаревшие удаляются. Если обучение отключено, прием пакетов производится только в случае, если ATU имеет соответствующую статическую запись. </p><p><strong><u>SA check</u></strong><br> Включение / выключение фильтрации входящих пакетов по адресу отправителя. При нормальной работе коммутатора опция выключена (set sa_check off) и трансляция ATU состоит в нахождении DA (MAC-адреса получателя) среди записей ATU. Если запись найдена, пакет перенаправляется на порт из этой записи, в противном случае рассылается на порты в соответствии с настройками. Если опция включена, прием пакета производится в случае, если ATU имеет запись, соответствующую SA (MAC-адресу отправителя) из входящего пакета. Пакеты с неизвестным SA отбрасываются. Если запись ATU для SA найдена, дальнейшая обработка соответствует нормальной работе коммутатора. </p><p><strong><u>Flood mcast</u></strong><br> Включение / выключение передачи через данный порт обычных (multicast) пакетов, для DA которых не найдена запись в таблице ATU. Нормальная работа коммутатора соответствует включенной опции. Отключение рассылки пакетов с неизвестным (новым) DA позволяет защититься от сканирования портов и атак, но влияет на работу протоколов, например ARP. </p><p><strong><u>Flood ucast</u></strong><br> Включение / выключение передачи через данный порт обычных (unicast) пакетов, для DA которых не найдена запись в таблице ATU. Нормальная работа коммутатора соответствует включенной опции. Отключение рассылки пакетов с неизвестным (новым) DA позволяет защититься от сканирования портов и атак, но влияет на работу протоколов, например ARP.</p> <p><strong><u>802.1q</u></strong><br> Выключение поддержки 802.1Q для порта или задание политики 802.1Q, которая будет использоваться для пакетов принятых через данный порт<br> off = Поддержка VLAN 802.1Q выключена.<br> fallback = Если таблица VTU содержит запись для VLAN пакета, то после обработки алгоритмом коммутатора пакеты передаются только на порты, входящие в вектора DPV, VPV и OPV <br> check = Пакет отбрасывается, если таблица VTU не содержит запись для VLAN пакета.<br> secure = Пакет отбрасывается, если таблица VTU не содержит запись для VLAN пакета или входящий порт не принадлежит VLAN в этой записи. </p><p><strong><u>PVID,</u>   <u>Forced</u></strong><br> Идентификатор VLAN &ldquo;по умолчанию&rdquo;, который может использоваться в качестве VLAN для принимаемых через порт пакетов. Флаг Forced определяет вариант присвоения PVID пакетам, принятым данным портом:<br> Если флаг включен, то значение VLAN назначается из PVID для всех пакетов (вне зависимости от наличия тэга в пакетах и поддержки портом 802.1Q).<br> Если флаг выключен, значение поля PVID назначается пакетам без тэга   и   всем пакетам, если для входящего порта поддержка 802.1Q выключена. Если пакет имеет тэг и поле VLAN в тэге равно 0 (priority tagged frame), то 0 переписывается значением из PVID. </p><p><strong><u>Outmode</u></strong><br> Управление добавлением тэга в пакеты, отправляемые через данный порт:<br> unmodified = пакеты, предназначенные для отправки через данный порт, передаются без изменений.<br> untagged = если отправляемый пакет содержит тэг, то он удаляется при отправке. <br> tagged = если отправляемый пакет не содержит тэга, то он добавляется при отправке.<br> always_tagged = тэг добавляется во все пакеты, передаваемые через данный порт. </p><p><strong><u>Tag type</u></strong><br> Задает способ обнаружения тэга во входящих пакетах:<br> ieee = по обнаружению 0x8100 после SA<br> CoreTag = по обнаружению значения CoreTag после SA (CoreTag задается в настройках коммутатора)</p> <p><strong><u>Priorsel,</u></strong><strong>   <u>VTU_ovr,</u>   <u>DA_ovr,</u>   <u>SA_ovr</u></strong><br> Выбор способа назначения приоритета для входящих пакетов:<br> tag_ip_port = Из поля User Prior тэга; в случае отсутствия тэга - из поля IP Prior в заголовке IP пакета; в случае, если пакет не формата IP, то используется значение параметра Priority.<br> ip_tag_port = Из поля IP Prior в заголовке IP пакета; в случае, если пакет не формата IP - из поля User Prior тэга; в случае отсутствия тэга используется значение параметра Priority.<br> port = Для всех пакетов используется значение параметра Priority.<br> Флаги VTU_ovr, DA_ovr, SA_ovr разрешают или запрещают переопределения приоритета полем prior из таблицы VTU  и полем prior из записи в таблице ATU, которой соответствует DA пакета  или  SA пакета. </p><p><strong><u>Tag remap</u></strong><br> Ввод записей таблицы отображения приоритетов из тэга TAG_MAP </p><p><strong><u>Priority</u></strong><br> Задает значение приоритета &ldquo;по умолчанию&rdquo; для порта</p> <p><strong><u>Outports (</u></strong><strong><u>OPV)</u></strong><br> В чекбоксах задается список портов данного коммутатора, на которые разрешена передача пакетов, принимаемых данным портом (Output Port Vector). </p> <p><strong><u>Out rate</u></strong><br> Определяет порог, используемый для ограничения скорости на выходе порта. Для гигабитного свитча значение параметра должно быть задано в пределах <strong>70..250000Кбит/с</strong>, а для 100-мегабитного – в пределах <strong>62..256000Кбит/с</strong>. Значение <strong>max</strong> соответствует выключению ограничения скорости.</p> `;

function Ports({ user }) {
  const [ports, setPorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  
  const isAdmin = user?.['admin-privilege'] === true;

  useEffect(() => {
    loadPorts();
  }, []);

  const loadPorts = async () => {
    try {
      const data = await api.get('/get-switch-ports');
      setPorts(data.ports || []);
    } catch (error) {
      console.error('Failed to load ports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="section-loading">Loading ports...</div>;
  }

  // Split ports by is-inner property
  const innerPorts = ports.filter(port => port['is-inner'] === true);
  const externalPorts = ports.filter(port => port['is-inner'] === false);

  const renderPortsTable = (portsData, title) => (
    <div style={{ marginBottom: '30px' }}>
      <div className="ports-stat-switch-header">
        <h3>{title}</h3>
      </div>
      <div className="dslports-stat-table-wrapper">
        <table className="dslports-stat-table">
          <colgroup>
            <col style={{ width: '120px' }} />
            <col style={{ width: '100px' }} />
            <col style={{ width: '100px' }} />
            <col style={{ width: '120px' }} />
            <col style={{ width: '120px' }} />
            <col style={{ width: '120px' }} />
            {isAdmin && <col style={{ width: '140px' }} />}
          </colgroup>
          <thead>
            <tr>
              <th>Port</th>
              <th>Switch #</th>
              <th>Port #</th>
              <th>Type</th>
              <th>State</th>
              <th>Speed</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {portsData.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? "7" : "6"} style={{ textAlign: 'center', color: '#666' }}>
                  No ports available
                </td>
              </tr>
            ) : (
              portsData.map((portItem, index) => (
                <tr key={portItem.port || index}>
                  <td className="dslports-stat-table__port-name">{portItem.port}</td>
                  <td className="dslports-stat-table__number">{portItem['phys-num-switch']}</td>
                  <td className="dslports-stat-table__number">{portItem['phys-num-port']}</td>
                  <td>{portItem.type}</td>
                  <td>
                    <span className={`status-badge status-${portItem.state ? 'active' : 'inactive'}`}>
                      {portItem.state ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>{portItem.speed}</td>
                  {isAdmin && (
                    <td>
                      <button className="btn-small">Настроить</button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="ports-section">
      <div className="section-header-with-help">
        <h2>Сетевые порты</h2>
        <button 
          type="button" 
          className="help-button" 
          onClick={() => setShowHelp(!showHelp)}
          title={showHelp ? "Скрыть справку" : "Показать справку"}
        >
          {showHelp ? '✕' : '?'}
        </button>
      </div>
      
      {showHelp && (
        <div className="help-block">
          <div className="help-content" dangerouslySetInnerHTML={{ __html: PORTS_HELP_CONTENT }} />
        </div>
      )}
      
      {renderPortsTable(innerPorts, 'Внутренние порты')}
      {renderPortsTable(externalPorts, 'Внешние порты')}
      
      <div className="monitors-info">
        <p>
          <strong>Описание параметров портов:</strong>
        </p>
        <ul>
          <li><strong>Port</strong> — имя порта в системе</li>
          <li><strong>Switch #</strong> — номер коммутатора, к которому относится порт</li>
          <li><strong>Port #</strong> — физический номер порта на коммутаторе</li>
          <li><strong>Type</strong> — тип порта (медный/оптический)</li>
          <li><strong>State</strong> — текущее состояние порта (активен/неактивен)</li>
          <li><strong>Speed</strong> — скорость работы порта</li>
        </ul>
        <p>
          <strong>Внутренние порты</strong> — порты для связи между коммутаторами и внутренней коммутации
        </p>
        <p>
          <strong>Внешние порты</strong> — пользовательские порты для подключения оконечного оборудования
        </p>
        {isAdmin && (
          <p className="monitors-note">
            Для настройки параметров порта используйте кнопку "Настроить" (доступна только администраторам).
          </p>
        )}
      </div>
    </div>
  );
}

export default Ports;

