import fs = require("fs");

import config = require("../../config");
import classes = require("./classes");

const {RandomSeed} = config;
const {Games, Checklist} = classes;

type TorchType = InstanceType<typeof classes.Torch>;
type OtryadkiType = InstanceType<typeof classes.Otryadki>;

/**
 * Читает файл базы тегов, парсит строки по ';' и элементы по ','
 * Возвращает трехмерный массив строк: string[][][]
 */
function loadTags(filename: string): string[][][] {
    try {
        const fileContent = fs.readFileSync(filename, 'utf-8');
        const filelines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '');
        
        const splittedLines = filelines.map(line => line.split(';'));
        const tags = splittedLines.map(line => line.map(item => item.split(',')));
        
        return tags;
    } catch (error) {
        console.error(`Ошибка при чтении файла тегов ${filename}:`, error);
        return [];
    }
}

/**
 * Проверяет, подходит ли текущая свечка (Torch) под условия из базы тегов
 */
function isTorch(checkTorch: string[][], trueTorch: TorchType): boolean {
    if (
        trueTorch.getAge() !== classes.AnyAge &&
        !checkTorch[1]?.includes(trueTorch.getAge())
    ) {
        return false;
    }
    if (
        trueTorch.getGoal() !== classes.TorchAnyGoal &&
        !checkTorch[2]?.includes(trueTorch.getGoal())
    ) {
        return false;
    }
    if (
        trueTorch.getDuration() !== classes.TorchAnyDuration &&
        !checkTorch[3]?.includes(trueTorch.getDuration())
    ) {
        return false;
    }
    return true;
}

/**
 * Возвращает текстовое описание возраста
 */
function getAgeString(age: string): string {
    switch (age) {
        case "0": return "Младшие";
        case "1": return "Средние";
        case "2": return "Старшие";
        default:  return "Любая";
    }
}

/**
 * Возвращает текстовое описание цели для Свечки
 */
function torchGetGoalString(goal: string): string {
    switch (goal) {
        case "0": return "Финальная";
        case "1": return "Знакомство";
        case "2": return "Экватор";
        case "3": return "Тематическая";
        case "4": return "Конфликтная";
        default:  return "Любая";
    }
}

/**
 * Возвращает текстовое описание длительности для Свечки
 */
function torchGetDurationString(duration: string): string {
    switch (duration) {
        case "0": return "Средняя";
        case "1": return "Длинная";
        default:  return "Любая";
    }
}

/**
 * Проверяет, подходит ли текущее отрядное дело (Otryadki) под условия из базы тегов
 */
function isOtryadka(checkOtryadka: string[][], trueOtryadka: OtryadkiType): boolean {
    if (
        trueOtryadka.getAge() !== classes.AnyAge &&
        !checkOtryadka[1]?.includes(trueOtryadka.getAge())
    ) {
        return false;
    }
    if (
        trueOtryadka.getGoal() !== classes.OtryadkiAnyGoal &&
        !checkOtryadka[2]?.includes(trueOtryadka.getGoal())
    ) {
        return false;
    }
    if (
        trueOtryadka.getDuration() !== classes.OtryadkiAnyDuration &&
        !checkOtryadka[3]?.includes(trueOtryadka.getDuration())
    ) {
        return false;
    }
    return true;
}

/**
 * Возвращает текстовое описание цели для Отрядки
 */
function otryadkaGetGoalString(goal: string): string {
    switch (goal) {
        case "0":                     return "Знакомство";
        case "1":                     return "Командообразование";
        case "2":                     return "Творческая";
        case "3":                     return "Интеллектуальная";
        case "4":                     return "Конфликтная";
        case "5":                     return "Конкурсная";
        case "6":                     return "Ролевая";
        case "7":                     return "Ночная";
        case "8":                     return "Рефлексивная";
        case classes.OtryadkiNoGoal2: return ">";
        case classes.OtryadkiNoGoal:  return "<";
        default:                      return "Любая";
    }
}

/**
 * Возвращает текстовое описание длительности для Отрядки
 */
function otryadkaGetDurationString(duration: string): string {
    switch (duration) {
        case "0": return "До 1 часа";
        case "1": return "От 1 часа до 1.5 часов";
        case "2": return "От 1.5 часов до 2 часов";
        case "3": return "Более 2 часов";
        default:  return "Любая";
    }
}

function gamesGetTypeString(type: string): string {
    switch (type) {
        case "a":                 return "Игры с залом и в автобусе";
        case "l":                 return "Выявление лидера";
        case "m1":                return "Первичное знакомство";
        case "m2":                return "Закрепление знакомства";
        case "m":                 return "Миксеры";
        case "p":                 return "Розыгрыши";
        case "s":                 return "Снятие напряжения";
        case "t":                 return "Командообразование";
        case "t1":                return "Первичная тактилка";
        case "t2":                return "Вторичная тактилка";
        case classes.GamesNoType: return "<";
        default:                  return ">";
    }
}

function gamesGetTypeCount(type: string): number {
    switch (type) {
        case "a": return  classes.GamesAllAuditory;
        case "l": return  classes.GamesAllLeader;
        case "m1": return classes.GamesAllMeet1;
        case "m2": return classes.GamesAllMeet2;
        case "m": return  classes.GamesAllMixer;
        case "p": return  classes.GamesAllPrank;
        case "s": return  classes.GamesAllSex;
        case "t": return  classes.GamesAllTeam;
        case "t1": return classes.GamesAllTouch1;
        case "t2": return classes.GamesAllTouch2;
        default: return 0;
    }
}

function getChecklistType(type: string): string {
    switch (type) {
        case "0":  return "Готовимся к смене"; 
        case "1":  return "Знакомство с напарником";
        case "2":  return "Первый день";
        case "3":  return "Успешность оргпериода";
        case "4":  return "Идеальный номер";
        case "5":  return "Усталость";
        case "6":  return "Уборка";
        case "7":  return "Строим команду";
        case "8":  return "Разрешёнка";
        case "9":  return "Плачет по дому";
        case "10": return "Детское самоуправление";
        case "11": return "Детские таланты";
        case "12": return "ОВЗ";
        case "13": return "Апатия";
        case "14": return "Рефлексия";
        default: return "";
    }
}

const createAgeKey = (data: TorchType | OtryadkiType, age: string) : {label: string, payload: any} => {
    return {
        label: getAgeString(age),
        payload: data.setAge(age).toJSON()
    };
}

const createGoalKey = (data: TorchType | OtryadkiType, goal: string) : {label: string, payload: any} => {
    return {
        label: data instanceof classes.Torch ? torchGetGoalString(goal) : otryadkaGetGoalString(goal),
        payload: data.setGoal(goal).toJSON()
    };
}

const createDurationKey = (data: TorchType | OtryadkiType, duration: string) : {label: string, payload: any} => {
    return {
        label: data instanceof classes.Torch ? torchGetDurationString(duration) : otryadkaGetDurationString(duration),
        payload: data.setDuration(duration).toJSON()
    };
}

const createGamesKey = (type: string) : {label: string, payload: any} => {
    return {
        label: gamesGetTypeString(type),
        payload: new Games().setType(type).setTypeCount(gamesGetTypeCount(type)).toJSON()
    };
};

const createChecklistTypeKey = (type: string) : {label: string, payload: any} => {
    return {
        label: getChecklistType(type),
        payload: new Checklist().setType(type).toJSON()
    }
}

const sleep = async (sec: number) => {
    await new Promise(resolve => setTimeout(resolve, 1000 * sec));
}

const rand = (seed = RandomSeed) => {
    return Math.floor(Math.random() * seed);
}

// Экспорт всех функций в формате CommonJS
export = {
    loadTags,
    isTorch,
    getAgeString,
    torchGetGoalString,
    torchGetDurationString,
    isOtryadka,
    otryadkaGetGoalString,
    otryadkaGetDurationString,
    gamesGetTypeString,
    gamesGetTypeCount,
    createAgeKey,
    createGoalKey,
    createDurationKey,
    createGamesKey,
    createChecklistTypeKey,
    sleep,
    rand
};
