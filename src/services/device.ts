/**
 * Device wrapper stubs. Foundation only — no implementation.
 * Each wrapper will be implemented in its own EPIC.
 */
export const CameraWrapper = {
  async capture(): Promise<never> {
    throw new Error("CameraWrapper not implemented in foundation EPIC");
  },
};

export const LocationWrapper = {
  async getCurrent(): Promise<never> {
    throw new Error("LocationWrapper not implemented in foundation EPIC");
  },
};

export const FileSystemWrapper = {
  async write(_path: string, _data: string): Promise<never> {
    throw new Error("FileSystemWrapper not implemented in foundation EPIC");
  },
};

export const NotificationWrapper = {
  async requestPermission(): Promise<never> {
    throw new Error("NotificationWrapper not implemented in foundation EPIC");
  },
};
