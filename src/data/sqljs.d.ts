declare module "sql.js/dist/sql-asm.js" {
  type Value = string | number | null | Uint8Array;
  interface Statement {
    bind(params?: Value[]): boolean;
    step(): boolean;
    getAsObject(): Record<string, Value>;
    free(): boolean;
  }
  interface Database {
    exec(sql: string): { columns: string[]; values: Value[][] }[];
    run(sql: string, params?: Value[]): Database;
    prepare(sql: string): Statement;
    export(): Uint8Array;
  }
  export default function initSqlJs(): Promise<{ Database: new (data?: Uint8Array) => Database }>;
}
