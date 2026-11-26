import VKIO = require("vk-io");

import fs = require("fs");
import path = require("path");

const { API } = VKIO;

type APIType = InstanceType<typeof API>;

import config = require("../../config");
import messageFunctions = require("./messageFunctions");
import classes = require("../utils/classes");
import functions = require("../utils/functions");

const {
  Torch,
  Otryadki,
  Games,
  Internal,
  Checklist,
  NoAge,
  AnyAge,
  TorchNoGoal,
  TorchNoDuration,
  TorchAnyGoal,
  TorchAnyDuration,
  OtryadkiNoGoal,
  OtryadkiNoDuration,
  OtryadkiAnyGoal,
  OtryadkiAnyDuration,
  OtryadkiNoGoal2,
  GamesNoType,
  GamesNoType2,
  InternalAll,
  NoChecklistType0, NoChecklistType1, NoChecklistType2
} = classes;
const { MaxResults, MessageMaxSize } = config;
const {
  loadTags,
  isTorch,
  getAgeString,
  torchGetGoalString,
  torchGetDurationString,
  isOtryadka,
  otryadkaGetGoalString,
  otryadkaGetDurationString,
  gamesGetTypeString,
  createAgeKey,
  createGoalKey,
  createDurationKey,
  createGamesKey,
  createChecklistTypeKey,
  sleep,
  rand,
} = functions;
const {
  addStartButtons,
  sendAttachments,
  loadPhotoCache,
  sendMessage,
  sendMessageChoose,
  deleteMessage,
} = messageFunctions;

type TorchType = InstanceType<typeof Torch>;
type OtryadkiType = InstanceType<typeof Otryadki>;
type GamesType = InstanceType<typeof Games>;
type InternalType = InstanceType<typeof Internal>;
type ChecklistType = InstanceType<typeof Checklist>;

interface BotPayload {
  n: "t" | "o" | "g" | "i" | "p" | "c"; // "t" для свечек, "o" для отрядок, "g" для игротеки, "i" для внутряков и сквозухи, "p" для плейлистов, "c" для чеклистов
  a?: string;
  g?: string;
  d?: string;
  c?: string;
  t?: string;
}

const keyStart = {
  label: "В начало",
  payload: "start",
};
const keyNextTorch = {
  label: "Показать следующие",
  payload: "ct",
};
const keyNextOtryadki = {
  label: "Показать следующие",
  payload: "co",
};

const keyGamesAuditory = createGamesKey("a");
const keyGamesLeader = createGamesKey("l");
const keyGamesMeet1 = createGamesKey("m1");
const keyGamesMeet2 = createGamesKey("m2");
const keyGamesMixer = createGamesKey("m");
const keyGamesPrank = createGamesKey("p");
const keyGamesSex = createGamesKey("s");
const keyGamesTeam = createGamesKey("t");
const keyGamesTouch1 = createGamesKey("t1");
const keyGamesTouch2 = createGamesKey("t2");
const keyGamesNext = createGamesKey(GamesNoType2);
const keyGamesPrev = createGamesKey(GamesNoType);

const continueArrays: Record<number, string[]> = {};
const albumCache = loadPhotoCache();

const torches = loadTags("data/torches/torchesTags");
const otryadki = loadTags("data/otryadki/otryadkiTags");

const currentFile = path.basename(__filename);

const handleCallbackData = async (
  api: APIType,
  peerID: number,
  payload: BotPayload | string,
  lastMarkupMessage: number | undefined
) => {
  if (typeof payload === "string") {
    switch (payload) {
      case "start":
        return start(api, peerID, lastMarkupMessage);
      case "ct":
        return continueSend(api, peerID, lastMarkupMessage, "torches");
      case "co":
        return continueSend(api, peerID, lastMarkupMessage, "otryadki");
      case "m":
        return sendMotivation(api, peerID, lastMarkupMessage);
    }
  } else {
    let data;
    switch (payload.n) {
      case "t":
        data = new Torch().fromJSONObj(payload as any);

        if (data.getAge() === NoAge)
          return chooseAge(api, peerID, data, lastMarkupMessage);
        else if (data.getGoal() === TorchNoGoal)
          return chooseGoal(api, peerID, data, lastMarkupMessage);
        else if (data.getDuration() === TorchNoDuration)
          return chooseDuration(api, peerID, data, lastMarkupMessage);
        else
          return sendResults(api, peerID, data, lastMarkupMessage, "torches");

      case "o":
        data = new Otryadki().fromJSONObj(payload as any);

        if (data.getAge() === NoAge)
          return chooseAge(api, peerID, data, lastMarkupMessage);
        else if (
          data.getGoal() === OtryadkiNoGoal ||
          data.getGoal() === OtryadkiNoGoal2
        )
          return chooseGoal(api, peerID, data, lastMarkupMessage);
        else if (data.getDuration() === OtryadkiNoDuration)
          return chooseDuration(api, peerID, data, lastMarkupMessage);
        else
          return sendResults(api, peerID, data, lastMarkupMessage, "otryadki");

      case "g":
        data = new Games().fromJSONObj(payload as any);

        if (data.getType() === GamesNoType || data.getType() === GamesNoType2)
          return gamesChooseType(
            api,
            peerID,
            lastMarkupMessage,
            data.getType()
          );
        else if (data.getCount() === 0)
          return sendGI(api, peerID, data, lastMarkupMessage);
        else return continueSendGI(api, peerID, data, lastMarkupMessage);

      case "i":
        data = new Internal().fromJSONObj(payload as any);

        if (data.getCount() === 0)
          return sendGI(api, peerID, data, lastMarkupMessage);
        else return continueSendGI(api, peerID, data, lastMarkupMessage);

      case "c":
        data = new Checklist().fromJSONObj(payload as any);

        if ([NoChecklistType0, NoChecklistType1, NoChecklistType2].includes(data.getType()))
          return chooseChecklistType(api, peerID, data, lastMarkupMessage);
        else
          return sendChecklist(api, peerID, data, lastMarkupMessage);
    }
  }
};

const start = async (
  api: APIType,
  peerID: number,
  lastMarkupMessage: number | undefined
) => {
  const text = `Чем я могу помочь?

Предупреждение: ВК ограничивает использование отправки, редактирования и удаления сообщения, поэтому слишком частое использование бота может привести к тому, что он перестанет отвечать. Если такое произошло, подождите некоторое время, потом вернитесь к нему.
Также ВК сам по себе может провисать и долго реагировать.
В случае чего можно обратиться в IT-отдел.`;
  return await sendMessageChoose(
    api,
    peerID,
    text,
    lastMarkupMessage,
    `${currentFile} - start()`,
    addStartButtons(new VKIO.KeyboardBuilder().inline())
  );
};

const chooseAge = async (
  api: APIType,
  peerID: number,
  data: TorchType | OtryadkiType,
  lastMarkupMessage: number | undefined
) => {
  let message = data instanceof Torch ? "Свечки" : "Отрядки";
  message = `Выбранная категория: ${message}
    
Выбери необходимую возрастную группу:`;
  // Массив всех возможных возрастных групп
  const ageIds = ["0", "1", "2", AnyAge];

  const keyboard = new VKIO.KeyboardBuilder().inline();

  // Генерируем кнопки и раскладываем их по 2 в ряд
  ageIds
    .map((ageId) => createAgeKey(data, ageId))
    .forEach((btn, index) => {
      if (index > 0 && index % 2 === 0) keyboard.row();
      keyboard.callbackButton(btn);
    });

  // В самом конце добавляем кнопку «Старт» на отдельную строчку
  keyboard.row().callbackButton(keyStart);
  return await sendMessageChoose(
    api,
    peerID,
    message,
    lastMarkupMessage,
    `${currentFile} - choose_age`,
    keyboard
  );
};

const chooseGoal = async (
  api: APIType,
  peerID: number,
  data: TorchType | OtryadkiType,
  lastMarkupMessage: number | undefined
) => {
  const dit = data instanceof Torch;
  const message = `Выбранная категория: ${dit ? "Свечки" : "Отрядки"}
Выбранная возрастная группа: ${getAgeString(data.getAge())}

Выбери необходимую цель:`;
  const keyboard = new VKIO.KeyboardBuilder().inline();
  if (dit) {
    // === СВЕЧКИ ===
    // Массив целей для Свечек (0, 1, 2, 3, 4, а также Любая цель)
    const torchGoals = ["0", "1", "2", "3", "4", TorchAnyGoal];
    const torchButtons = torchGoals.map((goalId) =>
      createGoalKey(data, goalId)
    );

    // Размещаем по 2 кнопки в ряд с помощью встроенного цикла
    torchButtons.forEach((btn, index) => {
      if (index > 0 && index % 2 === 0) keyboard.row();
      keyboard.callbackButton(btn);
    });
  } else {
    if (data.getGoal() === OtryadkiNoGoal) {
      // Первая страница целей Отрядок
      const page1Goals = [OtryadkiAnyGoal, "0", "1", "2", "3", "4"];
      const page1Buttons = page1Goals.map((goalId) =>
        createGoalKey(data, goalId)
      );
      page1Buttons.forEach((btn, index) => {
        if (index > 0 && index % 2 === 0) keyboard.row();
        keyboard.callbackButton(btn);
      });
      // Кнопка перехода на следующую страницу
      const keyNext = createGoalKey(data, OtryadkiNoGoal2);
      keyboard.row().callbackButton(keyNext);
    } else {
      // Вторая страница целей Отрядок
      const page2Goals = ["5", "6", "7", "8"];
      const page2Buttons = page2Goals.map((goalID) =>
        createGoalKey(data, goalID)
      );
      page2Buttons.forEach((btn, index) => {
        if (index > 0 && index % 2 === 0) keyboard.row();
        keyboard.callbackButton(btn);
      });
      // Кнопка возврата на первую страницу целей
      const keyPrev = createGoalKey(data, OtryadkiNoGoal);
      keyboard.row().callbackButton(keyPrev);
    }
  }
  const keyBack = {
    label: "Назад",
    payload: data
      .setAge(NoAge)
      .setGoal(dit ? TorchNoGoal : OtryadkiNoGoal)
      .toJSON(),
  };
  keyboard.row().callbackButton(keyBack).row().callbackButton(keyStart);
  return await sendMessageChoose(
    api,
    peerID,
    message,
    lastMarkupMessage,
    `${currentFile} - choose_goal`,
    keyboard
  );
};

const chooseDuration = async (
  api: APIType,
  peerID: number,
  data: TorchType | OtryadkiType,
  lastMarkupMessage: number | undefined
) => {
  const dit = data instanceof Torch;
  let message = `Выбранная категория: ${dit ? "Свечки" : "Отрядки"}
Выбранная возрастная группа: ${getAgeString(data.getAge())}
Выбранная цель: ${
    dit
      ? torchGetGoalString(data.getGoal())
      : otryadkaGetGoalString(data.getGoal())
  }

Выбери необходимую длительность:`;
  const keyboard = new VKIO.KeyboardBuilder().inline();
  if (dit) {
    const torchDurations = ["0", "1", TorchAnyDuration];
    const torchButtons = torchDurations.map((durationID) =>
      createDurationKey(data, durationID)
    );
    torchButtons.forEach((btn, index) => {
      if (index > 0 && index % 2 === 0) keyboard.row();
      keyboard.callbackButton(btn);
    });
  } else {
    const otryadkiDurations = ["0", "1", "2", "3", OtryadkiAnyDuration];
    const otryadkiButtons = otryadkiDurations.map((durationID) =>
      createDurationKey(data, durationID)
    );
    otryadkiButtons.forEach((btn, index) => {
      if (index > 0 && index % 2 === 0) keyboard.row();
      keyboard.callbackButton(btn);
    });
  }
  const keyBack = {
    label: "Назад",
    payload: data
      .setGoal(dit ? TorchNoGoal : OtryadkiNoGoal)
      .setDuration(dit ? TorchNoDuration : OtryadkiNoDuration)
      .toJSON(),
  };
  keyboard.row().callbackButton(keyBack).row().callbackButton(keyStart);
  return await sendMessageChoose(
    api,
    peerID,
    message,
    lastMarkupMessage,
    `${currentFile} - choose_duration`,
    keyboard
  );
};

const sendResults = async (
  api: APIType,
  peerID: number,
  data: TorchType | OtryadkiType,
  lastMarkupMessage: number | undefined,
  need: "torches" | "otryadki"
) => {
  const dit = data instanceof Torch;
  let suitable = dit
    ? torches.filter((x) => isTorch(x, data))
    : otryadki.filter((x) => isOtryadka(x, data));
  let message = dit ? "Свечки" : "Отрядки";
  let goal = dit
    ? torchGetGoalString(data.getGoal())
    : otryadkaGetGoalString(data.getGoal());
  let duration = dit
    ? torchGetDurationString(data.getDuration())
    : otryadkaGetDurationString(data.getDuration());
  const keyboard = new VKIO.KeyboardBuilder().inline();
  let lenst = suitable.length;
  const key_back = {
    label: "Назад",
    payload: data
      .setDuration(dit ? TorchNoDuration : OtryadkiNoDuration)
      .toJSON(),
  };

  if (lenst === 0) {
    keyboard.callbackButton(key_back).row().callbackButton(keyStart);

    message = `К сожалению, мне ничего не удалось найти по запросу:
Выбранная категория: ${message}
Выбранная возрастная группа: ${getAgeString(data.getAge())}
Выбранная цель: ${goal}
Выбранная длительность: ${duration}

Могу я помочь чем-то другим?`;

    return await sendMessageChoose(
      api,
      peerID,
      message,
      lastMarkupMessage,
      `${currentFile} - send_results() - 0`,
      keyboard
    );
  } else {
    await deleteMessage(
      api,
      peerID,
      lastMarkupMessage,
      `${currentFile} - send_results() - lenst`
    );
    message = `По запросу:
Выбранная категория: ${message}
Выбранная возрастная группа: ${getAgeString(data.getAge())}
Выбранная цель: ${goal}
Выбранная длительность: ${duration}
        
Были найдены следующие результаты:`;
    await sendMessage(
      api,
      peerID,
      message,
      `${currentFile} - send_results() - lenst`,
      undefined
    );
    const lm = lenst > MaxResults;
    message = lm
      ? "Найдены ещё результаты. Показать ещё? Или я могу помочь чем-то ещё?"
      : "Результатов больше нет. Могу я помочь чем-то ещё?";
    if (lm) {
      lenst = MaxResults;
      continueArrays[peerID] = suitable
        .slice(3)
        .map((x) => x?.[0]?.[0])
        .filter((item): item is string => item !== undefined);
      keyboard.callbackButton(
        need === "torches" ? keyNextTorch : keyNextOtryadki
      );
    }
    keyboard.row().callbackButton(key_back).row().callbackButton(keyStart);
    for (let i = 0; i < lenst; ++i) {
      const filename = suitable[i]?.[0]?.[0];
      if (filename) {
        const filePath = path.join("data", need, filename);
        const fullText = fs.readFileSync(filePath, "utf-8");
        let j = 0;
        let message = fullText.substring(
          j * MessageMaxSize,
          (j + 1) * MessageMaxSize
        );
        while (message.length) {
          try {
            await api.messages.send({
              peer_id: peerID,
              random_id: rand(),
              message,
            });
            message = fullText.substring(
              ++j * MessageMaxSize,
              (j + 1) * MessageMaxSize
            );
            sleep(1);
          } catch (e) {
            console.log(
              `handle_callback_data.ts - send_results - lenst - for - send():`,
              e
            );
            message = "";
          }
        }
        const image_dir = filePath + "i";
        if (fs.existsSync(image_dir)) {
          const files = fs.readdirSync(image_dir);
          await sendAttachments(api, peerID, image_dir, files, "photo");
        }
        const presentation_dir = filePath + "p";
        if (fs.existsSync(presentation_dir)) {
          const files = fs.readdirSync(presentation_dir);
          await sendAttachments(api, peerID, presentation_dir, files, "file");
        }
      }
    }
    return await sendMessage(
      api,
      peerID,
      message,
      `${currentFile} - send_results() - lenst`,
      keyboard
    );
  }
};

const continueSend = async (
  api: APIType,
  peerID: number,
  lastMarkupMessage: number | undefined,
  need: "torches" | "otryadki"
) => {
  await deleteMessage(
    api,
    peerID,
    lastMarkupMessage,
    `${currentFile} - continue_send()`
  );
  const rest = continueArrays[peerID];
  let lenst: number;
  if (rest) {
    lenst = rest.length;
  } else {
    return;
  }
  const keyboard = new VKIO.KeyboardBuilder().inline();
  const message =
    lenst <= MaxResults
      ? "Результатов больше нет. Могу я помочь чем-то ещё?"
      : "Найдёны ещё результаты. Показать ещё? Или я могу помочь чем-то ещё?";

  if (lenst > MaxResults) {
    lenst = MaxResults;
    continueArrays[peerID] = rest.slice(3);
    keyboard.callbackButton(
      need === "torches" ? keyNextTorch : keyNextOtryadki
    );
  }
  for (let i = 0; i < lenst; ++i) {
    if (rest) {
      const filename = rest[i];
      if (filename) {
        const filePath = path.join("data", need, filename);
        const fullText = fs.readFileSync(filePath, "utf-8");
        let j = 0;
        let message = fullText.substring(
          j * MessageMaxSize,
          (j + 1) * MessageMaxSize
        );
        while (message.length) {
          try {
            await api.messages.send({
              peer_id: peerID,
              random_id: rand(),
              message,
            });
            message = fullText.substring(
              ++j * MessageMaxSize,
              (j + 1) * MessageMaxSize
            );
            sleep(1);
          } catch (e) {
            console.log(
              `handle_callback_data.ts - continue_send - for - send():`,
              e
            );
            message = "";
          }
        }
        const image_dir = filePath + "i";
        if (fs.existsSync(image_dir)) {
          const files = fs.readdirSync(image_dir);
          await sendAttachments(api, peerID, image_dir, files, "photo");
        }
        const presentation_dir = filePath + "p";
        if (fs.existsSync(presentation_dir)) {
          const files = fs.readdirSync(presentation_dir);
          await sendAttachments(api, peerID, presentation_dir, files, "file");
        }
      }
    }
  }
  keyboard.row().callbackButton(keyStart);
  return await sendMessage(
    api,
    peerID,
    message,
    `${currentFile} - continue_send`,
    keyboard
  );
};

const gamesChooseType = async (
  api: APIType,
  peerID: number,
  lastMarkupMessage: number | undefined,
  type: string
) => {
  const message = `Порядок проведения игры
1. Загон/легенда
Загон необходим для того, чтобы вовлечь детей в процесс игры. Он должен быть красочным и интересным. Важно продумать его и говорить четко, не затрачивая на него слишком много времени. Загон позволяет поновому преподнести любую, уже известную игру.
2. Название игры
Необходимо сказать участникам название игры. Вы, в принципе, вольны изменять название, исходя из своей фантазии. Но во время обучения на школе вожатых существует фиксированный набор игр и названий, которые вы должны знать.
3. Цель
У каждой игры, которую вы проводите, есть цель, будь это просто развлечение или сплочение вашего коллектива. Важно знать, из какого блока в какой момент провести игру.
4. Правила
Объясните детям правила четко и ясно, доступным языком, по возможности продумайте свое объяснение заранее. Идеальное объяснение правил игры когда по итогу у детей не возникло ни одного вопроса, как играть, и не возникло ни одной накладки в недопонимании правил в процессе.
5. Техника безопасности (ТБ)
Крайне важно предупредить детей, что нужно быть осторожным. Напомнить, что важно заботиться не только о своем здоровье, но и о здоровье других участников игры. При объяснении правил техники безопасности старайтесь не использовать частицу «не», так как подсознательно мозг ее вычеркивает, и дети начинают делать то, то вы говорили не делать.
6. Все ли понятно?
В конце объяснения обязательно необходимо уточнить все ли вам понятно, есть ли вопросы? Если есть вопросы, нужно еще раз проговорить непонятные игрокам моменты.
7. УКВ (Управление, контроль, взаимодействие)
На протяжении игры необходимо помнить, что вы являетесь ведущим и именно от вас зависит, как будет развиваться действие. Управляйте процессом, контролируйте механику и соблюдение правил, а также дисциплину, взаимодействуйте с участниками.
8. Завершение
Красиво начали игру? Так красиво ее и завершите! Лучше всего связать загон и завершение одной темой. Будьте классными от начала и до конца!

Выбранная категория: Игры

Выбери необходимый тип игры:`;
  const keyboard = new VKIO.KeyboardBuilder().inline();
  if (type === GamesNoType) {
    keyboard
      .callbackButton(keyGamesAuditory)
      .callbackButton(keyGamesLeader)
      .row()
      .callbackButton(keyGamesMeet1)
      .callbackButton(keyGamesMeet2)
      .row()
      .callbackButton(keyGamesMixer)
      .callbackButton(keyGamesPrank)
      .row()
      .callbackButton(keyGamesSex)
      .callbackButton(keyGamesTeam)
      .row()
      .callbackButton(keyGamesNext);
  } else {
    keyboard
      .callbackButton(keyGamesTouch1)
      .callbackButton(keyGamesTouch2)
      .row()
      .callbackButton(keyGamesPrev);
  }
  keyboard.row().callbackButton(keyStart);
  sendMessageChoose(
    api,
    peerID,
    message,
    lastMarkupMessage,
    `${currentFile} - games_choose_type()`,
    keyboard
  );
};

const sendGI = async (
  api: APIType,
  peerID: number,
  data: GamesType | InternalType,
  lastMarkupMessage: number | undefined
) => {
  const dig = data instanceof Games;
  await deleteMessage(
    api,
    peerID,
    lastMarkupMessage,
    `${currentFile} - send_gi()`
  );
  let tip = dig
    ? ""
    : `Автор: Леонид Вешкурцев 
Как работать со сквозухами и Внутряками
Сквозные игры и внутряки — это не просто активности, а инструмент управления атмосферой отряда. Они работают только тогда, когда вожатый держит их под контролем и понимает, зачем вводит.
Любая игра должна быть объяснена понятно и один раз до конца. Дети должны чётко понимать правила, границы и моменты, где играть нельзя. Если правила «плавают», игра быстро развалится или уйдёт в деструктив.
Важно учитывать тайминг: не перегружать день сразу несколькими активностями, а распределять их так, чтобы они поддерживали динамику, а не утомляли. Сквозуха должна жить фоном, а не мешать режимным моментам.
Контроль — ключевой момент. Вожатый отслеживает, не возникает ли конфликтов, давления, исключения отдельных детей. При первых признаках деструктива игру нужно либо корректировать, либо останавливать.
Включённость должна быть добровольной. Нельзя заставлять участвовать через давление — лучше мягко вовлекать и давать возможность подключиться постепенно.
Обязательно продумывается логика завершения: подведение итогов, награждение, рефлексия. Это закрывает игровой цикл и даёт детям ощущение результата.
И главное: любая Внутряк или сквозуха должна работать на отряд — на сплочение, общение и эмоции, а не просто «чтобы было».`;
  if (dig) {
    switch (data.getType()) {
      case "l":
        tip = `Выявление лидера
Данный блок помогает понять: кто является лидером, кто готов взять на себя бразды правления в сложной ситуации, кто громче о себе заявляет и кого слушает весь коллектив.`;
        break;
      case "p":
        tip = `Розыгрыши
Игры розыгрыши или одноразовые игры, проводятся, чтобы убить время и развлечься., а также чтобы размять мозги и заставить детей думать нестандартно. Часто, в них заложен принцип, до которого нужно догадаться.`;
        break;
      case "s":
        tip = `На снятие эмоционального напряжения
Данные игры созданы для того, чтобы дети взаимодействовали более тесно. Блок только для старших детей (16+), в игры из данного блока вожатый с детьми никогда не играет, а дети никогда не проводят. Период проведения только после экватора, проводятся лишь при необходимости. Перед проведением обязательно согласовать со старшим вожатым.`;
        break;
      case "t":
        tip = `Командообразование
Данный блок сплотить коллектив, научиться действовать сообща и прислушиваться друг к другу.`;
        break;
      case "t1":
        tip = `Тактильный контакт
Блок необходим для того, чтобы люди осмотрелись вокруг, адаптировались к среде и друг другу, все ощупали и потрогали, сблизились тактильно с остальными участниками игры.
Первичный тактильный контакт
Подтип игр этого блока, с которых начинают осваиваться в новом пространстве. Можно трогать предметы вокруг, товарищей по команде за руки, ноги, корпус. Нельзя дотрагиваться до земли, обуви (помним про гигиену), до лица и шеи сокомандников (мы только начинаем знакомиться).`;
        break;
      default:
        tip = `Тактильный контакт
Блок необходим для того, чтобы люди осмотрелись вокруг, адаптировались к среде и друг другу, все ощупали и потрогали, сблизились тактильно с остальными участниками игры.
Вторичный тактильный контакт
Подтип игр этого блока, особенность которых в том, что ребята начинают сокращать дистанцию, контактировать один на один. Во время этих игр можно поэтапно начинать дотрагиваться до областей шеи и лица сокомандников, однако все еще помним про гигиену (если вы трогали что-то потенциально грязное/пыльное, не стоит этими же руками трогать лица друзей).`;
    }
    if (tip !== "")
      await sendMessage(
        api,
        peerID,
        tip,
        `${currentFile} - send_gi() - tip_games`,
        undefined
      );
  } else {
    const fullPath = path.join("data", "internal", "i", "i.png");
    try {
      await api.messages.send({
        peer_id: peerID,
        message: tip,
        attachment: albumCache[fullPath],
        random_id: rand(),
      });
    } catch (e) {
      console.log(`${currentFile} - send_gi() - tip_internal - send():`, e);
    }
  }
  let message = dig
    ? `Игры
Выбранный тип: ${gamesGetTypeString(data.getType())}`
    : "Внутряки и сквозухи";
  message = `По запросу:
Выбранная категория: ${message}

Были найдены следующие результаты:`;
  const subPath = dig
    ? path.join("data", "games", data.getType())
    : path.join("data", "internal");
  await sendMessage(
    api,
    peerID,
    message,
    `${currentFile} - send_games() - found`,
    undefined
  );
  for (let i = 0; i < MaxResults; ++i) {
    const fullPath = path.join(subPath, String(i));
    const fullText = fs.readFileSync(fullPath, "utf-8");
    let j = 0;
    let message = fullText.substring(
      j * MessageMaxSize,
      (j + 1) * MessageMaxSize
    );
    while (message.length) {
      try {
        await api.messages.send({
          peer_id: peerID,
          message,
          random_id: rand(),
        });
        message = fullText.substring(
          ++j * MessageMaxSize,
          (j + 1) * MessageMaxSize
        );
        sleep(1);
      } catch (e) {
        console.log(`${currentFile} - send_gi() - for - send():`, e);
        message = "";
      }
    }
  }
  message =
    "Найдены ещё результаты. Показать ещё? Или я могу помочь чем-то ещё?";
  const keyNext = {
    label: "Показать следующие",
    payload: data.setCount(MaxResults).toJSON(),
  };
  const keyboard = new VKIO.KeyboardBuilder().inline().callbackButton(keyNext);
  if (dig) {
    const keyBack = {
      label: "Назад",
      payload: data.setCount(0).setType(GamesNoType).toJSON(),
    };
    keyboard.row().callbackButton(keyBack);
  }
  keyboard.row().callbackButton(keyStart);
  return sendMessage(
    api,
    peerID,
    message,
    `${currentFile} - send_gi()`,
    keyboard
  );
};

const continueSendGI = async (
  api: APIType,
  peerID: number,
  data: GamesType | InternalType,
  lastMarkupMessage: number | undefined
) => {
  await deleteMessage(
    api,
    peerID,
    lastMarkupMessage,
    `${currentFile} - continue_send_games()`
  );
  const dig = data instanceof Games;
  const diff = (dig ? data.getTypeCount() : InternalAll) - data.getCount();
  const dm = diff > MaxResults;
  const lenst = dm ? MaxResults : diff;
  const keyboard = new VKIO.KeyboardBuilder().inline();
  const subPath = dig
    ? path.join("data", "games", data.getType())
    : path.join("data", "internal");
  for (let i = 0; i < lenst; ++i) {
    const fullPath = path.join(subPath, String(i + data.getCount()));
    const fullText = fs.readFileSync(fullPath, "utf-8");
    let j = 0;
    let message = fullText.substring(
      j * MessageMaxSize,
      (j + 1) * MessageMaxSize
    );
    while (message.length) {
      try {
        await api.messages.send({
          peer_id: peerID,
          message,
          random_id: rand(),
        });
        message = fullText.substring(
          ++j * MessageMaxSize,
          (j + 1) * MessageMaxSize
        );
        sleep(1);
      } catch (e) {
        console.log(`${currentFile} - continue_send_games() - for - send()`, e);
        message = "";
      }
    }
  }
  const message = dm
    ? "Найдены ещё результаты. Показать ещё? Или я могу помочь чем-то ещё?"
    : "Результатов больше нет. Могу я помочь чем-то ещё?";
  if (dm) {
    const keyNextGames = {
      label: "Показать следующие",
      payload: data.setCount(data.getCount() + MaxResults).toJSON(),
    };
    keyboard.callbackButton(keyNextGames);
  }
  keyboard.row().callbackButton(keyStart);
  return await sendMessage(
    api,
    peerID,
    message,
    `${currentFile} - continue_send_games()`,
    keyboard
  );
};

const chooseChecklistType = async (
  api: APIType,
  peerID: number,
  data: ChecklistType,
  lastMarkupMessage: number | undefined
) => {
  //await deleteMessage(api, peerID, lastMarkupMessage, `${currentFile} - chooseChecklistType`);
  const message = `Выбранная категория: Чек-листы
  
Выбери интересующий чек-лист:`;

  const keyboard = new VKIO.KeyboardBuilder().inline();
  var pageTypes: string[] = [];
  var keyPrev;
  var keyNext;
  if (data.getType() === NoChecklistType0) {
    pageTypes = ["0", "1", "2", "3", "4", "5"];
    keyPrev = {
      label: "<",
      payload: new Checklist().setType(NoChecklistType2).toJSON()
    };
    keyNext = {
      label: ">",
      payload: new Checklist().setType(NoChecklistType1).toJSON()
    };
  } else if (data.getType() === NoChecklistType1) {
    pageTypes = ["6", "7", "8", "9", "10", "11"];
    keyPrev = {
      label: "<",
      payload: new Checklist().setType(NoChecklistType0).toJSON()
    };
    keyNext = {
      label: ">",
      payload: new Checklist().setType(NoChecklistType2).toJSON()
    }
  } else {
    pageTypes = ["12", "13", "14"];
    keyPrev = {
      label: "<",
      payload: new Checklist().setType(NoChecklistType1).toJSON()
    }
    keyNext = {
      label: ">",
      payload: new Checklist().setType(NoChecklistType0).toJSON()
    }
  }
  const pageButtons = pageTypes.map((typeId) => createChecklistTypeKey(typeId));
  pageButtons.forEach((btn, index) => {
    if (index > 0 && index % 2 === 0) keyboard.row();
    keyboard.callbackButton(btn);
  });
  keyboard.row().callbackButton(keyPrev).callbackButton(keyNext);
  const keyBack = {
    label: "Назад",
    payload: new Checklist().toJSON()
  }
  keyboard.row().callbackButton(keyBack).row().callbackButton(keyStart);
  return await sendMessageChoose(api, peerID, message, lastMarkupMessage, `${currentFile} - chooseChecklistType`, keyboard);
};

const sendChecklist = async (api: APIType, peerID: number, data: ChecklistType, lastMarkupMessage: number | undefined) => {
  await deleteMessage(api, peerID, lastMarkupMessage, `${currentFile} - sendChecklist()`);
  const text = `Чем я могу помочь?
    
Предупреждение: ВК ограничивает использование отправки, редактирования и удаления сообщения, поэтому слишком частое использование бота может привести к тому, что он перестанет отвечать. Если такое произошло, подождите некоторое время, потом вернитесь к нему.
Также ВК сам по себе может провисать и долго реагировать.
В случае чего можно обратиться в IT-отдел.`;
  const checklistDir = path.join("data", "chek-listy_atmo", data.getType() + "i");
  const files = fs.readdirSync(checklistDir);
  await sendAttachments(api, peerID, checklistDir, files, "photo");
  return await sendMessage(api, peerID, text, `${currentFile} - sendChecklist()`, addStartButtons(new VKIO.KeyboardBuilder().inline()));
}

const sendMotivation = async (
  api: APIType,
  peerID: number,
  lastMarkupMessage: number | undefined
) => {
  await deleteMessage(
    api,
    peerID,
    lastMarkupMessage,
    `${currentFile} - sendMotivation`
  );
  const text = `Чем я могу помочь?
    
Предупреждение: ВК ограничивает использование отправки, редактирования и удаления сообщения, поэтому слишком частое использование бота может привести к тому, что он перестанет отвечать. Если такое произошло, подождите некоторое время, потом вернитесь к нему.
Также ВК сам по себе может провисать и долго реагировать.
В случае чего можно обратиться в IT-отдел.`;
  const motivationImageDir = path.join("data", "motivation", "i");
  const files = fs.readdirSync(motivationImageDir);
  const randomIndex = Math.floor(Math.random() * files.length);
  const motivation = files[randomIndex] ?? "";
  await sendAttachments(api, peerID, motivationImageDir, [motivation], "photo");
  return await sendMessage(
    api,
    peerID,
    text,
    `${currentFile} - sendMotivation()`,
    addStartButtons(new VKIO.KeyboardBuilder().inline())
  );
};

export = { handleCallbackData };
