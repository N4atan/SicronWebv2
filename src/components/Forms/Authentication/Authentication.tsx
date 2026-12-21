import { useState } from 'react';
import './Authentication.css';
import RegisterForm from './RegisterForm';
import LoginForm from './LoginForm';

/** Alterna entre os formulários de login e de cadastro. */
export default function AuthenticationForm() {
    const [isLogin, setIsLogin] = useState<boolean>(true);

    return (
        <div className="form-container">
            {isLogin
                ? <LoginForm onChangeForm={() => setIsLogin(false)} />
                : <RegisterForm onChangeForm={() => setIsLogin(true)} />}
        </div>
    )
}
