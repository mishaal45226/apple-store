
interface NavDropdownProps{
children: React.ReactNode;
onClick: ()=> void;
}


const NavDropdown:React.FC<NavDropdownProps> = ({children,onClick}) => {
  return (
    <div onClick={onClick} className="px-4 py-4 hover:bg-purple-300 transition">
    {children}

    </div>
  )
}

export default NavDropdown