import { useEffect, useState} from "react";

const MainHeader = () =>{
    const [salut, SetSalut]= useState('Bonjour')
    return(
        <div className="bg-gray p-0 m-10">
            <h3>This is the header</h3>
            <button
            onClick={SetSalut("Bonsoir")}
            >
                Clique
            </button>
        </div>
    )
};

export default MainHeader;