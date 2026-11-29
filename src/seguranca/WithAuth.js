import { Navigate } from "react-router-dom";
import { getToken } from "./Autenticacao";

const WithAuth = (Component) => {
    const AuthRoute = (props) => {
        try {
            const isAuth = getToken() ? true : false;
            if (isAuth) {
                return <Component {...props} />;
            }
            return <Navigate to="/login" replace />;
        } catch (err) {
            return <Navigate to="/login" replace />;
        }
    };

    return AuthRoute;
};

export default WithAuth;