import logoDark from "./logo-dark.svg";
import logoLight from "./logo-light.svg";
import {
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarTrigger,
} from "@/components/ui/menubar"

import { Input } from "@/components/ui/input"
import { useState, useRef, useEffect } from "react";

type Message = {
    message: string,
    sender: "Agent" | "User"
}

export function Welcome() {
    const [msgs, SetMsgs] = useState<Message[]>([
        {message:"test", sender: "Agent"},
        {message:"what what ahsd asasd ", sender: "Agent"},
        {message:"what what ahsd asasd ", sender: "Agent"},
        {message:"what what ahsd asasd ", sender: "Agent"},
        {message:"what what ahsd asasd ", sender: "Agent"},
        {message:"test for user ", sender: "User"}
    ]);

    const [currMsg, SetCurrMsg] = useState("")
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
          SetMsgs([...msgs, {
              message: currMsg, 
            sender: "User"
          }]);
          SetCurrMsg("");
        }
      };

    const scrollableRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (scrollableRef.current){
            scrollableRef.current.scrollTop = scrollableRef.current.scrollHeight;
        }
    }, [currMsg])

    return (
    <div className="w-screen h-screen bg-gray-300 py-10">
        <div className="w-1/2 flex flex-col p-2 justify-between items-center mx-auto border-2 border-black rounded-md h-full bg-white">
            <div className="flex space-y-2 flex-col w-full overflow-auto" ref={scrollableRef}>
                {
                    msgs?.map(msg => {
                        const isUser = msg.sender === "User";
                        const border_color = isUser ? "border-blue-200" : "border-gray-200";
                    
                        const spacerLeftStyle = isUser ? "w-10" : "";
                        const spacerRightStyle = !isUser ? "w-10" : "";
                        return <>
                            <div className="flex">
                                <div className={spacerLeftStyle}></div>
                                <div className={`w-full ${border_color} rounded-md border-2 p-2 text-xs`}>
                                    {msg.message}
                                </div>
                                <div className={spacerRightStyle}></div>
                            </div>
                        </>
                    })
                }
            </div>
            
            <Input onKeyDown={handleKeyDown} 
                onChange={(e) => SetCurrMsg(e.target.value)} 
                value={currMsg}
                className="mt-2"
            />
        </div>

    </div>

    // <main className="flex items-center justify-center pt-16 pb-4">
    //   <div className="flex-1 flex flex-col items-center gap-16 min-h-0">
    //     <header className="flex flex-col items-center gap-9">
    //       <div className="w-[500px] max-w-[100vw] p-4">
    //         <img
    //           src={logoLight}
    //           alt="React Router"
    //           className="block w-full dark:hidden"
    //         />
    //         <img
    //           src={logoDark}
    //           alt="React Router"
    //           className="hidden w-full dark:block"
    //         />
    //       </div>
    //     </header>
    //     <div className="max-w-[300px] w-full space-y-6 px-4">
    //       <nav className="rounded-3xl border border-gray-200 p-6 dark:border-gray-700 space-y-4">
    //         <p className="leading-6 text-gray-700 dark:text-gray-200 text-center">
    //           What&apos;s next?
    //         </p>
    //         <ul>
    //         </ul>
    //       </nav>
    //     </div>
    //   </div>
    // </main>
  );
}

