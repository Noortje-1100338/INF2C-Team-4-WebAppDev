import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Button from "../../ui/button/button";
import { FormError, ErrorIcon } from "../formError";
import "../auth.css";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate } from "react-router";
import { useAuthContext } from "../../../context/authContext";

type LoginErrors = {
    email?: string;
    password?: string;
}

function LoginForm() {
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<LoginErrors>({});
    const { login } = useAuth();
    const navigate = useNavigate();
    const { setUser } = useAuthContext();
    const [isLoading, setIsLoading] = useState(false);

    function validate(email: string, password: string): LoginErrors {
        const e: LoginErrors = {};
        if (!email) e.email = "Email is required";
        else if (!/^[\s\S]*@[\s\S]*\.[\s\S]*$/.test(email)) e.email = "Invalid email address";
        if (!password) e.password = "Password is required";
        return e;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const e = validate(email, password);
        setErrors(e);
        if (Object.keys(e).length > 0) return;
    
        try {
            setIsLoading(true);
            const user = await login(email, password);
            setUser(user);
            navigate("/");
        } catch {
            setErrors({ email: "Invalid email address or password"});
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <div className="form-label-row">
                    <label htmlFor="email">Email</label>
                    <FormError message={errors.email} />
                </div>
                <div className="input-wrapper">
                    <input type="email" id="email" name="email" className={errors.email ? "input-error" : "" }      />
                    <ErrorIcon show={!!errors.email} />
                </div>
            </div>
            <div className="form-group">
                <div className="form-label-row">
                    <label htmlFor="password">Password</label>
                    <FormError message={errors.password} />
                </div>
                <div className="input-wrapper">
                    <input type={showPassword ? "text" : "password"} id="password" name="password" className={errors.password ? "input-error" : "" } />
                    <button type="button" className="input-eye" onClick={() => setShowPassword(p => !p)} aria-label={showPassword ? "Hide password" : "Show password"}>
                        {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
                    </button>
                </div>
            </div>
            <Button type="submit" loading={isLoading}>Log in</Button>
        </form>
    );
}

export default LoginForm;