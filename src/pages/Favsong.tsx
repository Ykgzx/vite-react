import { MinusCircleIcon } from "@heroicons/react/24/outline";


function Favsong() {
    return (
        <>
            <div className="min-h-screen text-white bg-gray-900 pt-24 md:pt-24 px-4">
                <h1 className="text-white text-xl font-bold flex justify-center items-center">My Favorite Song</h1>
                <div className="flex items-center gap-8 pt-14 pl-6">
                    <div className="border border-white rounded-md">
                        <img src="/btf.png" alt="" className="w-14 h-14"/>
                    </div>
                    <div>
                        <h1 className="text-md">back to friend</h1>
                        <h1 className="text-xs">Sombr</h1>
                    </div>
                    <MinusCircleIcon className="h-6 w-6 text-red-500" />
                </div>
            </div>
        </>
    )
}

export default Favsong