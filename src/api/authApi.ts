import axiosInstance from "./axios";

export const loginUser = (email: string, password: string) => {
  return axiosInstance.post("/auth/signin", {
    email,
    password,
  });
};

export const SignUpUser = (email: string, password: string, firstName: string, lastName: string) => {
  return axiosInstance.post("/auth/signup", {
    email,
    password,
    firstName,
    lastName
  });
};
