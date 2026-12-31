import type {
  ParsedModule,
  Source,
  UnserializedParsedModule
} from './content.ts';
import type {ElmModule, ElmApp} from './elm-js.js';
import type {Path} from './path.ts';
import type {SendPort, SubscribePort} from './promisify-port.ts';
import type {Worker} from 'node:worker_threads';

export type ParseJob = {
  elmParserPath: Path;
  source: Source;

  callback: {
    (error: Error): void;
    (error: undefined, result: ParsedModule | null): void;
  };
};

export type ParserModule = ElmModule<ParserPorts, undefined, ['ParseMain']>;
export type ParserApp = ElmApp<ParserPorts>;

type ParserPorts = {
  requestParsing: SendPort<string>;
  parseResult: SubscribePort<UnserializedParsedModule | null>;
};

/**
 * A worker thread and whether it is currently busy.
 */
export type CustomWorker = {
  worker: Worker;
  busy: boolean;
};
