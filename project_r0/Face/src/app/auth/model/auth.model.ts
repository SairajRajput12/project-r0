export class AuthRequest {
    email: string = ''; 
    password: string = ''; 
    name: string = ''; 
}

export class UserObject {
    id: number = 0; 
    email: string = ''; 
}

export class ActivityObject {
    id: number = 0; 
    entity_type: string = ''; 
    entity_id: number = 0; 
    action: string = ''; 
    timestamp: string = '';
    metadata: Record<string, any> = {};
}


export class LoginData {
    token: string = ''; 
    user: UserObject = new UserObject(); 
    activityLogin: ActivityObject = new ActivityObject(); 
}

export class LoginResponse{
    success: boolean = false; 
    message: string = ''; 
    data: LoginData = new LoginData();
}


export class SingnupData {
    message: string = ''; 
    user: Record<string, any> = {}; 
    activitySignup: ActivityObject = new ActivityObject();
    token?: string = ''
}

export class SingupRespose {
    success: boolean = false; 
    message: string = ''; 
    recovery_key: string = ''; 
    data: SingnupData = new SingnupData();
}