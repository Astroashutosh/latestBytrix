// // src/components/LevelUsers.jsx
// import { useState } from "react";
// import { ethers } from "ethers";
// import { useSelector } from "react-redux";
// import contractAbi from "../../contractAbi.json";

// export default function LevelUsers() {
//   const [selectedLevel, setSelectedLevel] = useState(1);
//   const [levelData, setLevelData] = useState([]);

//   const contractAddress = useSelector((state) => state.user.contractAddress);
//   const userAddress = useSelector((state) => state.user.walletAddress);
//   const isConnected = useSelector((state) => state.user.isConnected);

// async function fetchLevelUsers() {
//   try {
//     const provider = new ethers.JsonRpcProvider("https://rpc.anghscan.org/");
//     const ctr = new ethers.Contract(contractAddress, contractAbi, provider);

//     const [levelUsers, activeTotals, totalUsers] =
//       await ctr.getLevelUsersWithActiveTotal(userAddress, selectedLevel);

//     // safety check
//     if (!levelUsers || levelUsers.length === 0) {
//       setLevelData([]);
//       return;
//     }

//     const formatted = levelUsers.map((addr, index) => ({
//       user: addr,
//       total: Number(ethers.formatUnits(activeTotals[index], 18)),
//     }));

//     setLevelData(formatted);
//   } catch (e) {
//     console.error("Level Fetch Error:", e);
//     setLevelData([]);
//   }
// }

//   return (
//     <div className="bg-[#0b1824]/60 p-6 rounded-xl border border-[#1c3d5a] text-white mt-10">
//       <h2 className="text-3xl font-semibold text-[#00FFFF] text-center mb-5">
//         Level Based Users
//       </h2>

//       {!isConnected ? (
//         <div className="text-center text-gray-300 py-3">Connect Wallet First</div>
//       ) : (
//         <>
//           {/* Level Selection */}
//           <div className="flex items-center gap-3 justify-center mb-6">
//             <label className="text-white">Select Level:</label>
//             <select
//               value={selectedLevel}
//               onChange={(e) => setSelectedLevel(Number(e.target.value))}
//               className="border rounded-md px-3 py-1 bg-[#122334] text-white"
//             >
//               {Array.from({ length: 20 }).map((_, i) => (
//                 <option key={i + 1} value={i + 1}>
//                   Level {i + 1}
//                 </option>
//               ))}
//             </select>

//             <button
//               onClick={fetchLevelUsers}
//               className="bg-[#00BFFF] text-black px-4 py-1 rounded-md font-semibold"
//             >
//               Fetch
//             </button>
//           </div>

//           {/* Table */}
//           {levelData.length > 0 ? (
//             <div className="overflow-x-auto">
//               <table className="table-auto w-full border border-[#1c3d5a] rounded-lg">
//                 <thead className="bg-[#0a2540] text-lg">
//                   <tr>
//                     <th className="py-2">User Address</th>
//                     <th className="py-2">Active Total</th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-[#13263c]">
//                   {levelData.map((u, idx) => (
//                     <tr key={idx} className="text-center">
//                       <td className="py-2">{u.user}</td>
//                       <td className="py-2">${u.total}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <div className="text-center text-gray-300 py-3">
//               No Data Yet — Select Level & Fetch
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }






import { useState } from "react";
import { ethers } from "ethers";
import { useSelector } from "react-redux";
import contractAbi from "../../contractAbi.json";

export default function LevelUsers() {
    const [selectedLevel, setSelectedLevel] = useState(1);
    const [levelData, setLevelData] = useState([]);
    const [loading, setLoading] = useState(false);

    const contractAddress = useSelector((state) => state.user.contractAddress);
    const userAddress = useSelector((state) => state.user.walletAddress);


    const isConnected = useSelector((state) => state.user.isConnected);

    async function fetchLevelUsers() {
        if (!isConnected || !userAddress || !contractAddress) {
            console.warn("Wallet not connected or contract missing");
            return;
        }

        try {
            setLoading(true);

            const provider = new ethers.JsonRpcProvider("https://rpc.anghscan.org/");
            const ctr = new ethers.Contract(contractAddress, contractAbi, provider);

            const result = await ctr.getLevelUsersWithActiveTotal(
                userAddress,
                selectedLevel
            );

            // ABI ke according destructuring
            const levelUsers = result[0];
            const activeTotals = result[1];
            const totalUsers = result[2];

            console.log("RAW:", levelUsers, activeTotals, totalUsers);

            if (!levelUsers || levelUsers.length === 0) {
                setLevelData([]);
                return;
            }

            const formatted = levelUsers.map((addr, i) => ({
                user: addr,
                total: Number(ethers.formatUnits(activeTotals[i], 18)),
            }));

            setLevelData(formatted);
        } catch (err) {
            console.error(" Level Fetch Error:", err);
            setLevelData([]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="bg-[#0b1824]/60 p-6 rounded-xl border border-[#1c3d5a] text-white mt-10">
            <h2 className="text-3xl font-semibold text-[#00FFFF] text-center mb-5">
                Level Based Users
            </h2>

            {!isConnected ? (
                <div className="text-center text-gray-300 py-3">
                    Connect Wallet First
                </div>
            ) : (
                <>
                    {/* Level Selection */}
                    <div className="flex items-center gap-3 justify-center mb-6">
                        <label>Select Level:</label>

                        <select
                            value={selectedLevel}
                            onChange={(e) => setSelectedLevel(Number(e.target.value))}
                            className="border rounded-md px-3 py-1 bg-[#122334] text-white"
                        >
                            {Array.from({ length: 20 }).map((_, i) => (
                                <option key={i + 1} value={i + 1}>
                                    Level {i + 1}
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={fetchLevelUsers}
                            disabled={loading}
                            className="bg-[#00BFFF] text-black px-4 py-1 rounded-md font-semibold disabled:opacity-60"
                        >
                            {loading ? "Fetching..." : "Fetch"}
                        </button>
                    </div>

                    {/* Table */}
                    {levelData.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full border border-[#1c3d5a]">
                                <thead className="bg-[#0a2540]">
                                    <tr>
                                        <th className="py-2">User Address</th>
                                        <th className="py-2">Active Total</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-[#13263c]">
                                    {levelData.map((u, idx) => (
                                        <tr key={idx} className="text-center">
                                            <td className="py-2">{u.user}</td>
                                            <td className="py-2">${u.total}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        !loading && (
                            <div className="text-center text-gray-300 py-3">
                                No Data Yet — Select Level & Fetch
                            </div>
                        )
                    )}
                </>
            )}
        </div>
    );
}
