import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../Providers/AuthProvider";
import { Spinner } from "../components/ui";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <Spinner label="Checking session..." />;
  return user ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;
