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
import { useState } from "react";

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

    const [curr_msg, SetCurrMsg] = useState("")
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
          SetMsgs([...msgs, {
            message: curr_msg, 
            sender: "User"
          }]);
          SetCurrMsg("");
        }
      };

    return (
    <div className="w-screen h-screen bg-gray-300 py-10">
        <div className="w-1/2 flex flex-col p-2 justify-between items-center mx-auto border-2 border-black rounded-md h-full bg-white">
            <div className="flex space-y-2 flex-col w-full">
                {
                    msgs?.map(msg => {
                        const border_color = msg.sender === "User" ? "blue-200" : "gray-200";
                        return <div className={`w-full border-${border_color} rounded-md border-2 p-2`}>
                            {msg.message}
                        </div>
                    })
                }
            </div>

            <Input onKeyDown={handleKeyDown}  onChange={(e) => SetCurrMsg(e.target.value)}/>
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

