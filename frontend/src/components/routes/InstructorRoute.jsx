import { Navigate } from "react-router-dom";

function InstructorRoute({ children }) {
    if (localStorage.getItem("role") !== "INSTRUCTOR") {
        return <Navigate to="/instructor/login" replace />;
    }

    return children;
}

export default InstructorRoute;
