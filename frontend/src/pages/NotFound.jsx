
export default function NotFound() {
  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-white">
        <h1 className="text-4xl font-bold">404 - Not Found</h1>
        <p className="mt-4">The page you are looking for does not exist.</p>
        
        <div className="flex justify-center mt-4 ">
        <a href="/" className="text-blue-500 hover:bg-blue-500 hover:text-white hover:duration-500 hover:scale-105 border-2 border-blue-400 outline-none px-4 py-2 rounded">
          Go back to Home
        </a>
        </div>
      </div>
     
    </>
  )
}
