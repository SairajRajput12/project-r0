const constant = {
    USER_ID_REGEX: '^[a-zA-Z0-9]+$',
    EMAIL_REGEX: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
    PASSWORD_REGEX: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{6,}$'
};

export default constant;