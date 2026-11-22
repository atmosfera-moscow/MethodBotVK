import 'dotenv/config';

const NodeENV = process.env.NodeENV || 'development';
const Port = process.env.Port;
const Conf = process.env.TestConf;
const DatabaseURL = process.env.DatabaseURL;
const VKBotToken = process.env.VKBotToken || "";

const MaxResults = 3;
const MessageMaxSize = 4096;
const RandomSeed = 999999999;

export = {NodeENV, Port, Conf, DatabaseURL, VKBotToken, MaxResults, MessageMaxSize, RandomSeed};