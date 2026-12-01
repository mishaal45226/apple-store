interface NullDataProps{
    title : string;
}

const Nulldata:React.FC<NullDataProps> = ({title}) => {

return(
    <div className=" w-full h-[50vh] flex items-center justify-center text-xl md:text-3xl pt-8 text-red-500">
     <p className="font-medium">{title}</p>
    </div>
)
}

export default Nulldata;