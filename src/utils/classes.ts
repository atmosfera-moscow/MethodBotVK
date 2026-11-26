const AnyAge = "3";
const NoAge = "4";

const TorchAnyGoal = "5";
const TorchNoGoal = "6";
const TorchAnyDuration = "2";
const TorchNoDuration = "3";

const OtryadkiAnyGoal = "9";
const OtryadkiNoGoal = "10";
const OtryadkiNoGoal2 = "11";
const OtryadkiAnyDuration = "4";
const OtryadkiNoDuration = "5";

const GamesNoType = "";
const GamesNoType2 = "0"
const GamesAllAuditory = 16;
const GamesAllLeader = 10;
const GamesAllMeet1 = 14;
const GamesAllMeet2 = 11;
const GamesAllMixer = 18;
const GamesAllPrank = 11;
const GamesAllSex = 7;
const GamesAllTeam = 16;
const GamesAllTouch1 = 7;
const GamesAllTouch2 = 6;

const InternalAll = 25;

const NoChecklistType0 = "15"
const NoChecklistType1 = "16"
const NoChecklistType2 = "17"

// Интерфейс для типизации структуры JSON-объекта
interface TorchJSON {
    n: "t";
    a: string;
    g: string;
    d: string;
}
  
class Torch {
  // В TypeScript приватные/защищенные поля объявляются явно
  protected _age: string = NoAge;
  protected _goal: string = TorchNoGoal;
  protected _duration: string = TorchNoDuration;

  // 0=Младшие, 1=Средние, 2=Старшие, 3=Любой, 4=Никакой
  public setAge(age: string): this {
    this._age = age;
    return this;
  }

  public getAge(): string {
    return this._age;
  }

  // 0=Финальная, 1=Знакомство, 2=Экватор, 3=Тематическая, 4=Конфликтная, 5=Любой, 6=Никакой
  public setGoal(goal: string): this {
    this._goal = goal;
    return this;
  }

  public getGoal(): string {
    return this._goal;
  }

  // 0=Средняя, 1=Длинная, 2=Любой, 3=Никакой
  public setDuration(duration: string): this {
    this._duration = duration;
    return this;
  }

  public getDuration(): string {
    return this._duration;
  }

  // Стандартный метод в JS/TS для сериализации в JSON
  public toJSON(): TorchJSON {
    return {
      n: "t",
      a: this._age,
      g: this._goal,
      d: this._duration
    };
  }

  // Восстановление состояния из сырого объекта
  public fromJSONObj(obj: TorchJSON): this {
    this._age = obj.a;
    this._goal = obj.g;
    this._duration = obj.d;
    return this;
  }
}

// Интерфейс для типизации структуры JSON-объекта
interface OtryadkiJSON {
    n: "o";
    a: string;
    g: string;
    d: string;
}
  
class Otryadki {
  // В TypeScript приватные/защищенные поля объявляются явно
  protected _age: string = NoAge;
  protected _goal: string = OtryadkiNoGoal;
  protected _duration: string = OtryadkiNoDuration;

  // 0=Младшие, 1=Средние, 2=Старшие, 3=Любой, 4=Никакой
  public setAge(age: string): this {
    this._age = age;
    return this;
  }

  public getAge(): string {
    return this._age;
  }

  // 0=Финальная, 1=Знакомство, 2=Экватор, 3=Тематическая, 4=Конфликтная, 5=Любой, 6=Никакой
  public setGoal(goal: string): this {
    this._goal = goal;
    return this;
  }

  public getGoal(): string {
    return this._goal;
  }

  // 0=Средняя, 1=Длинная, 2=Любой, 3=Никакой
  public setDuration(duration: string): this {
    this._duration = duration;
    return this;
  }

  public getDuration(): string {
    return this._duration;
  }

  // Стандартный метод в JS/TS для сериализации в JSON
  public toJSON(): OtryadkiJSON {
    return {
      n: "o",
      a: this._age,
      g: this._goal,
      d: this._duration
    };
  }

  // Восстановление состояния из сырого объекта
  public fromJSONObj(obj: OtryadkiJSON): this {
    this._age = obj.a;
    this._goal = obj.g;
    this._duration = obj.d;
    return this;
  }
}

interface GamesJSON {
  n:  "g";
  t:  string;
  c:  number;
  tc: number;
}

class Games {
  protected _type: string = GamesNoType;
  protected _count: number = 0;
  protected _typeCount: number = 0;

  public setType(type: string): this {
    this._type = type;
    return this;
  }

  public getType(): string {
    return this._type;
  }

  public setCount(count: number): this {
    this._count = count;
    return this;
  }

  public getCount(): number {
    return this._count;
  }

  public setTypeCount(count: number): this {
    this._typeCount = count;
    return this;
  }

  public getTypeCount(): number {
    return this._typeCount;
  }

  public toJSON(): GamesJSON {
    return {
      n: "g",
      t: this._type,
      c: this._count,
      tc: this._typeCount
    }
  }

  public fromJSONObj(obj: GamesJSON): this {
    this._type = obj.t;
    this._count = obj.c;
    this._typeCount = obj.tc;
    return this;
  }
}

interface InternalJSON {
  n: "i";
  c: number;
}

class Internal {
  protected _count: number = 0;

  public setCount(count: number): this {
    this._count = count;
    return this;
  }

  public getCount(): number {
    return this._count;
  }

  public toJSON(): InternalJSON {
    return {
      n: "i",
      c: this._count
    }
  }

  public fromJSONObj(obj: InternalJSON): this {
    this._count = obj.c;
    return this;
  }
}

interface ChecklistJSON {
  n: "c";
  t: string;
}

class Checklist {
  protected _type : string = NoChecklistType0;

  public setType(type: string): this {
    this._type = type;
    return this;
  }

  public getType() {
    return this._type;
  }

  public toJSON(): ChecklistJSON {
    return {
      n: "c",
      t: this._type
    }
  }

  public fromJSONObj(obj: ChecklistJSON): this {
    this._type = obj.t;
    return this;
  }
}

export = { Torch, Otryadki,
           Games, Internal,
           Checklist,
           NoAge, AnyAge,
           TorchNoDuration, TorchAnyDuration,
           TorchNoGoal, TorchAnyGoal,
           OtryadkiNoDuration, OtryadkiAnyDuration,
           OtryadkiNoGoal, OtryadkiAnyGoal,
           OtryadkiNoGoal2,
           GamesNoType, GamesNoType2,
           GamesAllAuditory, GamesAllLeader,
           GamesAllMeet1, GamesAllMeet2,
           GamesAllMixer, GamesAllPrank,
           GamesAllSex, GamesAllTeam,
           GamesAllTouch1, GamesAllTouch2,
           InternalAll,
           NoChecklistType0, NoChecklistType1,
           NoChecklistType2
          };