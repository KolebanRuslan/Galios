import { useEffect, useState } from 'react';
import { supportsStatisticsMenuItem } from '../../scripts/constants.js';
import { formatBitRate, normalizePortTraffic } from '../../scripts/portTraffic.js';
import { api } from '../../services/api.js';
import PortsStat from './PortsStat.jsx';
import Monitors from './Monitors.jsx';
import DslportsShow from './DslportsShow.jsx';
import DslportsStat from './DslportsStat.jsx';
import VCT from './VCT.jsx';
import SFP from './SFP.jsx';

const PORT_HISTORY_LENGTH = 60;
const STATISTICS_TAB_STORAGE_KEY = 'galios.active-statistics-tab';

const STAT_HELP_CONTENT = `
<h3>Справка по Статистике</h3>
<p>В разделе статистики можно воспользоваться одной из опций получения данных статистики от портов. Здесь же можно включить порт в режим мониторинга, запустить процедуру проверки кабеля VCT  и отобразить параметры модулей SFP.</p>
<h3>Stats</h3>
<p>Средство отображения активности коммутатора Stats внизу страницы отображает загрузку портов в виде столбчатых диаграмм относительно общей полосы пропускания (с учетом возможного ограничения скорости).  Отображаются только внутренние порты коммутатора, а также те, которые имеют соединение.<br> Диаграммы строятся динамически каждые 5 секунд, для входящего и для исходящего трафика. Диаграмма загрузки по входу имеет темно-зеленый цвет (левый столбец), по выходу - светло-зеленый (правый столбец). Внизу для каждого порта в цифровом виде выводится текущая скорость в килобитах/секунду и загрузка в процентах.</p>
<h3>Ports stat</h3>
<p>Ports Stat при нажатии кнопок [Показать все] и [Показать выбранные] выводит текущее значение счетчиков статистики для всех портов коммутатора или для портов выбранных чекбоксами. Кнопки [Очистить все] и [Очистить выбранные] используется для сброса счетчиков (UASCNT, CONCNT, CTIME и TIME кнопкой не сбрасывются).</p>
<table class='help-table' border='1' cellspacing='0' cellpadding='0'>
<tr><td><br> IN_UNICAST </td><td colspan='2'><p>количество обычных (не широковещательных и не с групповой адресацией) пакетов, принятых портом без ошибок.</p></td></tr>
<tr><td><p>IN_BROADCAST</p></td><td colspan='2'><p>количество широковещательных пакетов, принятых портом без ошибок.</p></td></tr>
<tr><td><p>IN_MULTICAST</p></td><td colspan='2'><p>количество пакетов с групповой адресацией, принятых портом без ошибок.</p></td></tr>
<tr><td><p>IN_UNDERSIZE</p></td><td><p>количество пакетов с длиной менее 64 байта, принятых портом без ошибок. </p></td><td rowspan='7'><p>Пакеты  отброшены на приеме.</p></td></tr>
<tr><td><p>IN_FRAGMENTS</p></td><td><p>количество входящих пакетов с длиной менее 64 байта и имеющих неверную контрольную сумму. </p></td></tr>
<tr><td><p>IN_OVERSIZE</p></td><td><p>количество пакетов с длиной свыше максимального размера, принятых портом без ошибок. </p></td></tr>
<tr><td><p>IN_JABBER</p></td><td><p> количество входящих пакетов с длиной свыше максимального размера и имеющих неверную контрольную сумму. </p></td></tr>
<tr><td><p>IN_RX_ERR </p></td><td><p>количество входящих пакетов имеющих ошибки связанные с кодированием или нарушением формата (ошибки физического уровня).</p></td></tr>
<tr><td><p>IN_FCS_ERR </p></td><td><p>количество входящих пакетов нормального размера с неверной контрольной суммой (не учтенные другими счетчиками). </p></td></tr>
<tr><td><p>COLLISIONS</p></td><td><p>Количество коллизий, обнаруженных при работе порта в режиме полудуплекса (10HD или 100HD).</p></td></tr>
<tr><td><p>OUT_UNICAST</p></td><td colspan='2'><p>количество обычных (не широковещательных и не с групповой адресацией) пакетов, отправленных через порт.</p></td></tr>
<tr><td><p>OUT_BROADCAST</p></td><td colspan='2'><p>количество широковещательных пакетов, отправленных через порт.</p></td></tr>
<tr><td><p>OUT_MULTICAST</p></td><td colspan='2'><p>количество пакетов с групповой адресацией, отправленных через порт.</p></td></tr>
<tr><td><p>UASCNT</p></td><td colspan='2'><p>Время нахождения порта без соединения с момента включения питания или перезапуска устройства в секундах.</p></td></tr>
<tr><td><p>CONCNT</p></td><td colspan='2'><p>Количество установленных портом соединений с момента включения питания или перезапуска устройства</p></td></tr>
<tr><td><p>CTIME</p></td><td colspan='2'><p>Время нахождения порта в последнем соединении в секундах. Счетчик сбрасывается в момент установления соединения.</p></td></tr>
<tr><td><p>TIME</p></td><td colspan='2'><p>Время прошедшее с момента включения питания или перезапуска устройства в секундах. </p></td></tr>
</table>
<h3>Monitors</h3>
<p>Средства управления мониторингом позволяют переводить порты в режим, в котором на них передается исходящий или входящий трафик от других портов того же свитча. Режимы мониторинга для входящего трафика   и исходящего трафика настраиваются раздельно.<br> Для включения монитора в разделе Входящий (Исходящий) трайик чекбоксом указывается порт-монитор, на который будет передаваться весь трафик. Чекбоксами Источник(и) выбираются один или несколько портов, трафик которых будет мониторится. Кнопка [Применить] используется для обновления рабочей конфигурации.  Кнопка [Сбросить] отключает режим монитора для всех портов.</p>
<h3>vct</h3>
<p>Виртуальный кабельный тестер VCT посредством рефлектометрии производит проверку состояния соединительного кабеля подключенного к порту 10/100/1000 (4 пары) или 10/100 (2 пары). Для каждой пары определяются обрывы, короткие замыкания, рассогласования и расстояние до них. На время выполнения команды (3-4 секунды) соединение разрывается.<br> Пара по результатам проверки может иметь следующие состояния:</p>
<table class='help-table' border='1' cellspacing='0' cellpadding='0'>
<tr><td valign='top'><br> Состояние </td><td valign='top'><p align='center'>Вывод на терминал</p></td></tr>
<tr><td valign='top'><p>Нормальное подключение (согласованная нагрузка с обеих сторон)</p></td><td valign='top'><p><strong>Normal cable</strong><strong> </strong></p></td></tr>
<tr><td valign='top'><p>Обрыв пары  или  отсутствие кабеля.</p></td><td valign='top'><p><strong>Open in cable</strong><strong> </strong></p></td></tr>
<tr><td valign='top'><p>Короткое замыкание </p></td><td valign='top'><p><strong>Short in cable</strong><strong> </strong></p></td></tr>
<tr><td valign='top'><p>Обрыв одного провода, замыкание с соседней парой, плохой контакт.</p></td><td valign='top'><p><strong>Impedance mismatch</strong><strong> </strong></p></td></tr>
</table>
<p>В случае неисправности выводится расстояние в метрах до предполагаемого места повреждения с точностью +/‑2м.</p>
<h3>Параметры SFP</h3>
<p>По нажатию кнопки [Параметры SFP] на страницу выводятся таблицы с параметрами для всех модулей SFP. В случае если модуль не установлен или не имеет средств диагностики (нет интерфейса DDM) или средства диагностики не работают, для него отображается пустая таблица.  В верхней строке таблицы выводится состояние соединения:<br> UP - если соединение установлено  <br> DOWN - если нет соединения <br> NO SFP - если модуль SFP не установлен в корзину. <br> OFF - если порт отключен в настройках сетевых портов (в SFP при этом отключается передача).<br> Для модулей SFP, поддерживающих интерфейс DDM в верхней строке таблицы выводится наименование производителя модуля и серийный номер (эти данные читаются из модуля).  В круглых скобках выводится общий статус значений параметров:<br> (OK), если все параметры для которых включен контроль находятся в рабочем диапазоне  <br> (WARN), если один или несколько параметров, для которых включен контроль, имеют предаварийное или аварийное значение.<br> Далее для модулей SFP с интерфейсом DDM выводится детализация по следующим параметрам, считываемым из модулей.<br> SFP_TEMP - температура внутри модуля в градусах Цельсия<br> SFP_POW_RX - мощность принимаемого сигнала в dBm<br> SFP_POW_TX - мощность передаваемого сигнала в dBm<br> SFP_BIAS - ток смещения передающего лазера в миллиамперах<br> SFP_VCC - напряжение питания модуля в милливольтах<br> Для каждого из этих параметров выводится: текущее значение (столбец actual), переключатели режима контроля значений (столбец mode = off | sfp | manual), границы рабочего диапазона (столбец warning range). Пользователь может включать  или отключать контроль каждого параметра при помощи выпадающего списка:<br> <u>Если mode = off</u>, то проверка параметра на принадлежность рабочему диапазону не производится. Выбранное значение (off) переключателя режима копируются в рабочую конфигурацию при нажатии кнопки [Применить]. В таблице выводится только текущее значение параметра, остальные столбцы остаются пустыми. <br> <u>Если mode = </u><u>sfp</u>, то выполняется проверка параметра на принадлежность рабочему диапазону. Границы диапазона читается из модуля (заданы производителем модуля). Выбранное значение (sfp) переключателя режима копируются в рабочую конфигурацию при нажатии кнопки [Применить].  В таблице выводятся: текущее значение параметра, нижняя и верхние границы и статус параметра. Status = OK, если значение параметра лежит в рабочем диапазоне, status = WARN в противном случае. <br> <u>Если mode = </u><u>manual</u>, то выполняется проверка параметра на принадлежность рабочему диапазону. Диапазон в этом случае задается пользователем - верхняя и нижняя границы становятся доступны для редактирования непосредственно в таблице. Выбранное значение (manual) переключателя режима и значения границ диапазона копируются в рабочую конфигурацию при нажатии кнопки [Применить]. В таблице выводятся: текущее значение параметра, нижняя и верхние границы и статус параметра. status = OK, если значение параметра лежит в рабочем диапазоне, status = WARN в противном случае.<br> Если status = WARN, строка параметра в таблице подсвечивается желтым и на коммутаторе мигает светодиодный индикатор данного порта.</p>
<h3>DSLports show</h3>
<p>Получение сводной информации о состоянии соединения для каждого порта модема, а также параметров, позволяющих оценить качество соединения.</p>
<table class='help-table' border='1' cellspacing='0' cellpadding='0'>
<tr><td><br> LINK STATE </td><td><p>Состояние соединения по линии:<br> OFF – порт выключен<br> DN – соединение не установлено (LSTAT=2)<br> TRN – соединение устанавливается (LSTAT=3)<br> UP – соединение установлено (LSTAT=4)</p></td></tr>
<tr><td><p>TX/RX STATE </p></td><td><p>Состояние передачи данных:<br> WAIT – порт DSL ожидает освобождения порта коммутатора, данные не передаются.<br> ERR – данные от порта DSL заблокированы ввиду наличия ошибок сервисного канала или в случае невозможности компенсации дифференциальной задержки.<br> DATA – Данные от порта DSL передаются через порт коммутатора.</p></td></tr>
<tr><td><p>SNR/LOSS/PPBO </p></td><td><p>Текущие параметры и качество сигнала:<br> SNR – отношения сигнал/шум на приеме в db<br> LOSS – уровня затухания в линии в db<br> PPBO – уровня понижения мощности на передаче в db</p></td></tr>
<tr><td><p>RATE/PAM </p></td><td><p>Фактическая скорость соединения в Кбит/с и выбранный код передачи TCPAM-16/32/64/128.</p></td></tr>
<tr><td><p>LINE MODE</p></td><td valign='top'><p>Режим синхронизации, выбранный в настройках порта:<br> COT – порт передает синхросигнал в линию<br> RTA – порт выделяет синхронизацию из принимаемого сигнала</p></td></tr>
<tr><td><p>4W </p></td><td valign='top'><p>Индикатор включения порта в 4-проводном режиме:<br> &lsquo;-&lsquo; – 4-проводный режим выключен (используется 2-проводный режим)<br> &lsquo;+&lsquo; – 4-проводный режим включен</p></td></tr>
<tr><td valign='top'><p>SW PORT </p></td><td valign='top'><p>Коммутатор и номер порта коммутатора, к которому подключен данный порт DSL</p></td></tr>
</table>
<h3>DSLports stat</h3>
<p>Получение таймеров и счетчиков статистики портов модема.</p>
<table class='help-table' border='1' cellspacing='0' cellpadding='0'>
<tr><td><p>CONCNT</p></td><td><p>Счетчик успешных соединений порта по линии после момента включения питания или перезапуска.</p></td></tr>
<tr><td><p>CTIME</p></td><td><p>Время, прошедшее с момента установления текущего соединения. Таймер останавливается в момент разрыва соединения и сбрасывается при установлении соединения</p></td></tr>
<tr><td><p>UASCNT</p></td><td><p>Время нахождения порта без соединения с момента включения питания или перезапуска устройства в секундах.</p></td></tr>
<tr><td><p>TIME</p></td><td><p>Время, прошедшее с момента включения питания или перезапуска устройства в секундах. </p></td></tr>
<tr><td><p>CVCNT</p></td><td><p>Счетчик нарушений CRC фреймов SHDSL на приемной стороне. В том случае, если в течение одной секунды регистрируется более 50 плохих CRC, счетчик не наращивается на 50, а вместо этого инкрементируется SESCNT. Счетчик останавливаемся в случае, если соединение разорвано. </p></td></tr>
<tr><td><p>ESCNT</p></td><td><p>Счетчик односекундных интервалов, в течение которых на приемной стороне обнаружен 1 или более фреймов SHDSL с плохим CRC или была потеря синхронизации. Счетчик останавливаемся в случае, если соединение разорвано. </p></td></tr>
<tr><td><p>SESCNT</p></td><td><p>Счетчик односекундных интервалов, в течение которых на приемной стороне обнаружено 50 или более фреймов SHDSL с плохим CRC или была потеря синхронизации. Счетчик останавливаемся в случае, если соединение разорвано.</p></td></tr>
<tr><td><p>LOSWSCNT</p></td><td><p>Счетчик односекундных интервалов, в течение которых наблюдалось 1 или более случаев потери синхронизации. Под потерей синхронизации понимается обнаружение на приеме канала как минимум, трех последовательно пришедших фреймов с поврежденной синхропосылкой. </p></td></tr>
</table>
`;

const statisticsMenuItems = (deviceModel) => [
  { id: 'stats', label: 'Stats' },
  { id: 'ports-stat', label: 'Ports stat' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'dslports-show', label: 'Dslports show' },
  { id: 'dslports-stat', label: 'Dslports stat' },
  { id: 'vct', label: 'vct', requiresAdminPrivilege: true },
  { id: 'sfp', label: 'Параметры SFP' },
].filter((item) => supportsStatisticsMenuItem(item.id, deviceModel));

const getChartMaximum = (samples) => Math.max(
  1,
  ...samples.flatMap((sample) => [sample.incomingRate, sample.outgoingRate]),
);

const buildLinePath = (samples, rateKey, maximum) => {
  const firstSamplePosition = PORT_HISTORY_LENGTH - samples.length;
  const path = samples.map((sample, index) => {
    const x = ((firstSamplePosition + index) / (PORT_HISTORY_LENGTH - 1)) * 100;
    const y = 100 - Math.min(100, (sample[rateKey] / maximum) * 100);
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
  })
  .join(' ');

  if (samples.length !== 1) return path;

  const sample = samples[0];
  const y = 100 - Math.min(100, (sample[rateKey] / maximum) * 100);
  return `M 98 ${y.toFixed(2)} L 100 ${y.toFixed(2)}`;
};

function PortTrafficCard({ port, expanded = false, onOpen, onClose }) {
  const incomingLoading = `${Number(port.incomingPercent.toFixed(2))}%`;
  const outgoingLoading = `${Number(port.outgoingPercent.toFixed(2))}%`;

  return (
    <article className="port-traffic-chart__port">
      <p className="port-traffic-chart__maximum">Макс.: {formatBitRate(port.maximumRate)}</p>
      <div className="port-traffic-chart__bars" aria-label={`${port.name}: входящая ${formatBitRate(port.incomingRate)}, загрузка ${incomingLoading}; исходящая ${formatBitRate(port.outgoingRate)}, загрузка ${outgoingLoading}`}>
        <div className="port-traffic-chart__bar-column">
          <span className="port-traffic-chart__value">{formatBitRate(port.incomingRate)}</span>
          <span className="port-traffic-chart__loading">{incomingLoading}</span>
          <span className="port-traffic-chart__track">
            <span className="port-traffic-chart__bar is-incoming" style={{ height: `${port.incomingPercent}%` }} />
          </span>
        </div>
        <div className="port-traffic-chart__bar-column">
          <span className="port-traffic-chart__value">{formatBitRate(port.outgoingRate)}</span>
          <span className="port-traffic-chart__loading">{outgoingLoading}</span>
          <span className="port-traffic-chart__track">
            <span className="port-traffic-chart__bar is-outgoing" style={{ height: `${port.outgoingPercent}%` }} />
          </span>
        </div>
      </div>
      <h4>{port.name}</h4>
      <button
        className="btn-success port-traffic-chart__action"
        type="button"
        onClick={() => (expanded ? onClose(port.id) : onOpen(port.id))}
      >
        {expanded ? 'Закрыть график' : 'График'}
      </button>
    </article>
  );
}

function PortTrafficLineChart({ port, samples }) {
  const maximum = getChartMaximum(samples);
  const incomingPath = buildLinePath(samples, 'incomingRate', maximum);
  const outgoingPath = buildLinePath(samples, 'outgoingRate', maximum);

  return (
    <div className="port-traffic-chart__line-chart">
      <div className="port-traffic-chart__line-chart-header">
        <h4>График {port.name}</h4>
        <span>Макс.: {formatBitRate(maximum)}</span>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`История скорости порта ${port.name}; максимум ${formatBitRate(maximum)}`}>
        <line className="port-traffic-chart__line-grid" x1="0" y1="0" x2="100" y2="0" />
        <line className="port-traffic-chart__line-grid" x1="0" y1="50" x2="100" y2="50" />
        <line className="port-traffic-chart__line-grid" x1="0" y1="100" x2="100" y2="100" />
        <path className="port-traffic-chart__line is-incoming" d={incomingPath} />
        <path className="port-traffic-chart__line is-outgoing" d={outgoingPath} />
      </svg>
      <div className="port-traffic-chart__line-chart-scale" aria-hidden="true">
        <span>{formatBitRate(maximum)}</span>
        <span>0 бит/с</span>
      </div>
    </div>
  );
}

function Dashboard({ deviceInfo, user }) {
  const isAdmin = user?.['admin-privilege'];
  const availableMenuItems = statisticsMenuItems(deviceInfo?.version).filter(
    (item) => !item.requiresAdminPrivilege || isAdmin
  );
  const [activeTab, setActiveTab] = useState(() => {
    // При первой загрузке пытаемся восстановить из sessionStorage
    try {
      const storedTab = window.sessionStorage.getItem(STATISTICS_TAB_STORAGE_KEY);
      return storedTab || 'stats';
    } catch {
      return 'stats';
    }
  });
  const [showHelp, setShowHelp] = useState(false);
  const [portTraffic, setPortTraffic] = useState([]);
  const [portHistories, setPortHistories] = useState({});
  const [openPortIds, setOpenPortIds] = useState([]);
  const [closingPortIds, setClosingPortIds] = useState([]);
  const [returningPortIds, setReturningPortIds] = useState([]);
  const [isTrafficLoading, setIsTrafficLoading] = useState(true);
  const [trafficError, setTrafficError] = useState(false);

  // Сохраняем активную вкладку при каждом изменении
  useEffect(() => {
    try {
      window.sessionStorage.setItem(STATISTICS_TAB_STORAGE_KEY, activeTab);
    } catch {
      // The dashboard remains usable when browser storage is unavailable.
    }
  }, [activeTab]);

  // Валидируем активную вкладку после загрузки deviceInfo
  useEffect(() => {
    // Если deviceInfo еще не загружен, не делаем ничего
    if (!deviceInfo?.version) return;
    
    // Если текущая вкладка доступна в меню, оставляем её
    if (availableMenuItems.some((item) => item.id === activeTab)) return;

    // Если текущая вкладка недоступна для данного устройства, устанавливаем 'stats'
    setActiveTab('stats');
  }, [deviceInfo?.version]);

  useEffect(() => {
    if (activeTab !== 'stats') return undefined;

    let isMounted = true;
    let isRequestInProgress = false;
    const loadPortTraffic = async () => {
      if (isRequestInProgress) return;

      isRequestInProgress = true;
      try {
        const response = await api.getPackageCounts();
        if (!isMounted) return;

        const normalizedTraffic = normalizePortTraffic(response);
        setPortTraffic(normalizedTraffic);
        setPortHistories((previousHistories) => normalizedTraffic.reduce((histories, port) => {
          const previousSamples = previousHistories[port.id] || [];
          histories[port.id] = [
            ...previousSamples.slice(-(PORT_HISTORY_LENGTH - 1)),
            { incomingRate: port.incomingRate, outgoingRate: port.outgoingRate },
          ];
          return histories;
        }, {}));
        setTrafficError(false);
      } catch (error) {
        if (isMounted) setTrafficError(true);
      } finally {
        if (isMounted) setIsTrafficLoading(false);
        isRequestInProgress = false;
      }
    };

    setIsTrafficLoading(true);
    loadPortTraffic();
    const intervalId = window.setInterval(loadPortTraffic, 1000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [activeTab]);

  useEffect(() => {
    if (!returningPortIds.length) return undefined;

    const timeoutId = window.setTimeout(() => setReturningPortIds([]), 460);
    return () => window.clearTimeout(timeoutId);
  }, [returningPortIds]);

  const openPortGraph = (portId) => {
    setOpenPortIds((previousPortIds) => (
      previousPortIds.includes(portId) ? previousPortIds : [...previousPortIds, portId]
    ));
  };

  const closePortGraph = (portId) => {
    setClosingPortIds((previousPortIds) => (
      previousPortIds.includes(portId) ? previousPortIds : [...previousPortIds, portId]
    ));
  };

  const finishClosingPortGraph = (event, portId) => {
    if (event.target !== event.currentTarget) return;

    setOpenPortIds((previousPortIds) => previousPortIds.filter((id) => id !== portId));
    setClosingPortIds((previousPortIds) => previousPortIds.filter((id) => id !== portId));
    setReturningPortIds((previousPortIds) => [...previousPortIds, portId]);
  };

  const openPorts = openPortIds
    .map((portId) => portTraffic.find((port) => port.id === portId))
    .filter(Boolean);
  const openPortIdSet = new Set(openPortIds);

  // Группируем порты по свичам
  const portsBySwitch = portTraffic.reduce((acc, port) => {
    const switchNum = port.switch ?? 0;
    if (!acc[switchNum]) acc[switchNum] = [];
    acc[switchNum].push(port);
    return acc;
  }, {});

  const switches = Object.keys(portsBySwitch).sort();

  return (
    <div className="dashboard-section">
      <div className="section-header-with-help">
        <h2>Статистика</h2>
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
          <div className="help-content" dangerouslySetInnerHTML={{ __html: STAT_HELP_CONTENT }} />
        </div>
      )}
      
      <div className="device-details">
        <h3>Информация об устройстве</h3>
        <dl>
          <dt>Модель:</dt>
          <dd>{deviceInfo?.version || 'Неизвестно'}</dd>
          <dt>Серийный номер:</dt>
          <dd>{deviceInfo?.serialNumber || 'Неизвестно'}</dd>
          <dt>Версия прошивки:</dt>
          <dd>{deviceInfo?.firmwareVersion || 'Неизвестно'}</dd>
        </dl>
      </div>
      <nav className="statistics-menu" aria-label="Разделы статистики">
        <ul>
          {availableMenuItems.map((item) => (
            <li key={item.id}>
              <button
                className={activeTab === item.id ? 'is-active' : undefined}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {activeTab === 'stats' && (
        <div className="port-traffic-section">
          <h2>Статистика скорости портов</h2>
          
          {isTrafficLoading && !portTraffic.length ? (
            <p className="section-loading">Загрузка данных портов...</p>
          ) : trafficError && !portTraffic.length ? (
            <p className="section-error">Не удалось получить данные о скорости портов.</p>
          ) : !portTraffic.length ? (
            <p className="section-loading">Доступные порты не найдены.</p>
          ) : (
            <>
              {switches.map((switchNum) => {
                const switchPorts = portsBySwitch[switchNum] || [];
                const visibleSwitchPorts = switchPorts.filter((port) => !openPortIdSet.has(port.id));
                const openSwitchPorts = openPorts.filter((port) => port.switch === Number(switchNum));
                
                return (
                  <section key={switchNum} className="port-traffic-chart" aria-labelledby={`port-traffic-title-${switchNum}`}>
                    <div className="port-traffic-chart__header">
                      <div>
                        <h3 id={`port-traffic-title-${switchNum}`}>Switch {switchNum}</h3>
                        <p>Данные обновляются каждую секунду.</p>
                      </div>
                      <div className="port-traffic-chart__legend" aria-label="Обозначения графика">
                        <span><i className="is-incoming" />Входящая</span>
                        <span><i className="is-outgoing" />Исходящая</span>
                      </div>
                    </div>

                    <div className="port-traffic-chart__ports">
                      {visibleSwitchPorts.map((port) => (
                        <div className={returningPortIds.includes(port.id) ? 'port-traffic-chart__grid-item is-returning' : 'port-traffic-chart__grid-item'} key={port.id}>
                          <PortTrafficCard port={port} onOpen={openPortGraph} />
                        </div>
                      ))}
                    </div>

                    {openSwitchPorts.length > 0 && (
                      <div className="port-traffic-chart__expanded-ports">
                        {openSwitchPorts.map((port) => {
                          const isClosing = closingPortIds.includes(port.id);
                          return (
                            <section
                              className={isClosing ? 'port-traffic-chart__expanded-port is-closing' : 'port-traffic-chart__expanded-port'}
                              key={port.id}
                              onAnimationEnd={(event) => isClosing && finishClosingPortGraph(event, port.id)}
                            >
                              <PortTrafficCard port={port} expanded onClose={closePortGraph} />
                              <PortTrafficLineChart port={port} samples={portHistories[port.id] || []} />
                            </section>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </>
          )}
        </div>
      )}
      {activeTab === 'ports-stat' && <PortsStat user={user} />}
      {activeTab === 'monitors' && <Monitors user={user} />}
      {activeTab === 'sfp' && <SFP user={user} />}
      {activeTab === 'dslports-show' && <DslportsShow />}
      {activeTab === 'dslports-stat' && <DslportsStat user={user} />}
      {activeTab === 'vct' && <VCT user={user} />}
    </div>
  );
}

export default Dashboard;
