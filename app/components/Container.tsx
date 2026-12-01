interface ChildrenProps{
    children: React.ReactNode
    className?: string
}

// Same page width and side padding everywhere
const Container:React.FC<ChildrenProps> = ({children, className}) => {
  return (
    <div className={`shell ${className || ""}`}>
        {children}
    </div>
  )
}

export default Container
