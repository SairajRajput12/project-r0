export interface LoginModel {
  name?: string;
  email: string;
  password: string;
}

interface LoginUserModel {
  id: number;
  email: string;
  name: string;
  metadata?: UserMetadata;
}

export interface LoginResponseModel {
  success: boolean;
  message: string;
  user: LoginUserModel;
  recoveryKey?: string;
}

export interface RegisterModelRequest {
  message: string;
  user: LoginUserModel;
  recoveryKey?: string;
}

export interface UserMetadata {
  appearance?: {
    theme?: string;
    accentColor?: string;
    compactMode?: boolean;
  };
  focus?: {
    pomodoroDuration?: number;
    shortBreak?: number;
    longBreak?: number;
    longBreakInterval?: number;
    autoStart?: boolean;
  };
  notifications?: Record<string, boolean>;
  preferences?: {
    timezone?: string;
    backgroundUrl?: string;
  };
}