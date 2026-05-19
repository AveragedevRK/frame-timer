declare module '@bacons/apple-targets' {
  export class ExtensionStorage {
    constructor(appGroup: string);
    set(key: string, value: string | number | Record<string, unknown> | unknown[] | undefined): void;
    remove(key: string): void;
    static get(key: string): string | null;
    static reloadWidget(name?: string): void;
  }
}
