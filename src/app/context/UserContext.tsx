import { createContext, useState, ReactNode } from 'react';

interface UserContextType {
  name: string;
  setName: (name: string) => void;
  showWelcome: boolean;
  setShowWelcome: (show: boolean) => void;
}

export const UserContext = createContext<UserContextType>({
  name: 'Usuario',
  setName: () => {},
  showWelcome: false,
  setShowWelcome: () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState('Usuario');
  const [showWelcome, setShowWelcome] = useState(false);

  return (
    <UserContext.Provider value={{ name, setName, showWelcome, setShowWelcome }}>
      {children}
    </UserContext.Provider>
  );
}
