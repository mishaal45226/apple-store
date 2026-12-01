import Image from "next/image"
import { FaUserCircle } from "react-icons/fa"

interface Avatar{
src?: string | null | undefined,

}

const Avatar:React.FC<Avatar> = ({src}) => {

    if(src){
        <Image
        fill 
        src={src}
        alt="Avatar"
        className="rounded-full"
        height='30'
        width='30'
        />;
    }
    return <FaUserCircle size={24}/>;
}

export default Avatar;