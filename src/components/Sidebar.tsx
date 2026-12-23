import { EllipsisHorizontalIcon } from '@heroicons/react/24/outline';

function Sidebar() {
    return (
        <>
            <div className="fixed w-72 h-full bg-gray-800 shadow-lg flex flex-col pt-26 items-center py-4 gap-8 z-20">
                <div className=" flex justify-center items-center gap-10">
                    <h1 className="text-white text-lg font-bold">Your Collection</h1>
                    <h1 className="text-white text-sm font-bold border rounded-full p-2 flex justify-center items-center">+ Create</h1>
                </div>
                <div className="flex flex-col gap-8">
                    <div className="text-white flex items-center gap-6 border border-gray-700 rounded-md bg-gray-600 p-4">
                        <div>
                            <img src="/jjkgs.jpg" alt="" className="w-20 h-10"/>
                        </div>
                        <h1>JJK OP</h1>
                        <EllipsisHorizontalIcon className="h-6 w-6 text-gray-900" />
                    </div>
                    <div className="text-white flex items-center gap-6 border border-gray-700 rounded-md bg-gray-600 p-4">
                        <div>
                            <img src="/mha.jpg" alt="" className="w-20 h-10"/>
                        </div>
                        <h1>MHA OP</h1>
                        <EllipsisHorizontalIcon className="h-6 w-6 text-gray-900" />
                    </div>
                </div>
            </div>
        </>
    )
}

export default Sidebar