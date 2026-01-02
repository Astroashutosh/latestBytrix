import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import contractAbi from "../../savingAbi.json";
import erc20Abi from "../../erc20Abi.json";
import useEthers from "../../hooks/useEthers";
import { ethers, formatUnits } from "ethers";
import { useNotification } from "../../hooks/useNotification";
import { useNavigate, useParams } from "react-router";

function Form({ showModal }) {
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState(""); // <-- track input amount
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [usdtBalance, setUsdtBalance] = useState(0);
  const [refetch, setRefetch] = useState(false);

  const { showSuccess, showError } = useNotification();

  const { ref } = useParams();
  const navigate = useNavigate();

  const isConnected = useSelector((state) => state.user.isConnected);
  const walletAddress = useSelector((state) => state.user.walletAddress);
  const USDTAddress = useSelector((state) => state.user.BtxAddress);
  const contractAddress = useSelector((state) => state.user.savingContractAddress);
  const companyWalletAddress = useSelector(
    (state) => state.user.companyWalletAddress
  );

  const { signer } = useEthers();

  useEffect(() => {
    const getPrice = async () => {
      try {
        setBalanceLoading(true);
        // const provider = new ethers.JsonRpcProvider(
        //     "https://data-seed-prebsc-1-s1.binance.org:8545/"
        // ); 
        const provider = new ethers.JsonRpcProvider(
          "https://rpc.anghscan.org/"
        );

        const contract = new ethers.Contract(USDTAddress, erc20Abi, provider);

        const balance = await contract.balanceOf(walletAddress);
        const decimals = await contract.decimals();
        const formatted = formatUnits(balance, decimals);
        setUsdtBalance(formatted);


      } catch (error) {
        console.log(error)
        showError("Something went wrong while fetching the balance.");
      } finally {
        setBalanceLoading(false);
      }
    };

    isConnected ? getPrice() : setUsdtBalance(0);
  }, [isConnected, refetch]);

  const handleSubmit = async () => {
    try {
      if (!signer) {
        showError("Please connect your wallet first.");
        return;
      }

      if (!amount || parseFloat(amount) <= 0) {
        showError("Amount must be greater than 0!");
        return;
      }

      if (ref && ref.toLowerCase() == walletAddress.toLowerCase()) {
        {
          showError("Referrer and investor can not be same.");
          return;
        }
      }

      const referralAddress =
        ref && ethers.isAddress(ref) ? ref : companyWalletAddress;

      if (!ethers.isAddress(referralAddress)) {
        showError("Invalid referral address!");
        return;
      }

      setLoading(true);
      const tokenContract = new ethers.Contract(USDTAddress, erc20Abi, signer);
      const contract = new ethers.Contract(contractAddress, contractAbi, signer);
      console.log("1")
      // const feeIsApplicable = await contract.hasPaidPlan(walletAddress);
      // const amt = feeIsApplicable ? parseFloat(amount) + 5 : amount;
      // console.log({ amt })
      const value = ethers.parseUnits(amount.toString(), 18);
      // console.log({ value })
      // console.log({ contractAddress })

      const tx = await tokenContract.approve(contractAddress, value);
      await tx.wait();
      // alert(value)
      // alert(referralAddress)
      // console.log({ value, referralAddress })
      const tx2 = await contract.investSaving(value, referralAddress, {
        gasLimit: 500000,
      });
      await tx2.wait();

      showSuccess(`Successfully invested ${amount} USDT into the Saving Box!`);
      setAmount("");
      navigate("/saving/orders")
    } catch (error) {
      console.error(error);
      showError("Transaction failed.");
    } finally {
      setLoading(false);
      setRefetch((prev) => !prev)
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-2">
      <div className="max-w-xl rounded-3xl p-0.5 w-full bg-gradient-to-tr from-[#0afcb3] via-[#0891e0] to-[#08e7d5]">
        <div className="bg-black p-5 rounded-3xl flex flex-col gap-3">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-[#00BFFF] to-[#00FFFF] text-transparent bg-clip-text">
            Saving Box Investment
          </h2>

          <div className="bg-slate-600 p-1 rounded-xl">
            <div className="flex gap-2 px-2 bg-slate-600 rounded-lg items-center">
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading}
                className="flex-1 border-none py-2.5 focus:outline-none text-lg focus:text-[#00FFFF] font-semibold bg-transparent"
                type="number"
                placeholder="Enter amount (BTRX)"
              />
            </div>
          </div>

          <div className="flex justify-between">
            <span className="font-semibold">Amount</span>
            <span>
              <span className="text-gray-400">Balance</span>{" "}
              {balanceLoading ? "0.0000" : parseFloat(usdtBalance).toFixed(4)} -
              BTRX
            </span>
          </div>

          {isConnected ? (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-tr from-[#00BFFF] to-[#00FFFF] w-full py-2 rounded-full font-bold text-black/80 
              cursor-pointer hover:scale-103 hover:-translate-y-0.5 transition ease-in-out duration-200"
            >
              {loading ? (
                <span className="loading loading-spinner loading-md"></span>
              ) : (
                "Invest Now"
              )}
            </button>
          ) : (
            <button
              onClick={() => { showModal(true); }}
              className="bg-gradient-to-tr from-[#00BFFF] to-[#00FFFF] mt-3 w-full py-2 rounded-full font-bold text-black/90 
              cursor-pointer hover:scale-103 hover:-translate-y-0.5 transition ease-in-out duration-200"
            >
              Connect Wallet
            </button>
          )}

        </div>
      </div>
    </div>
  );
}

export default Form;













// import { useEffect, useState } from "react";
// import { useSelector } from "react-redux";
// import contractAbi from "../../savingAbi.json";
// import erc20Abi from "../../erc20Abi.json";
// import useEthers from "../../hooks/useEthers";
// import { ethers, formatUnits } from "ethers";
// import { useNotification } from "../../hooks/useNotification";
// import { useNavigate, useParams } from "react-router";

// function Form({ showModal }) {
//   const [loading, setLoading] = useState(false);
//   const [amount, setAmount] = useState(""); // <-- track input amount
//   const [balanceLoading, setBalanceLoading] = useState(false);
//   const [usdtBalance, setUsdtBalance] = useState(0);
//   const [refetch, setRefetch] = useState(false);

//   const { showSuccess, showError } = useNotification();

//   const { ref } = useParams();
//   const navigate = useNavigate();


// const [showConfirm, setShowConfirm] = useState(false);
// const [baseAmount, setBaseAmount] = useState(0);
// const [feeAmount, setFeeAmount] = useState(0);
// const [totalAmount, setTotalAmount] = useState(0);


//   const isConnected = useSelector((state) => state.user.isConnected);
//   const walletAddress = useSelector((state) => state.user.walletAddress);
//   const USDTAddress = useSelector((state) => state.user.BtxAddress);
//   const contractAddress = useSelector((state) => state.user.savingContractAddress);
//   const companyWalletAddress = useSelector(
//     (state) => state.user.companyWalletAddress
//   );

//   const { signer } = useEthers();

//   useEffect(() => {
//     const getPrice = async () => {
//       try {
//         setBalanceLoading(true);
//         // const provider = new ethers.JsonRpcProvider(
//         //     "https://data-seed-prebsc-1-s1.binance.org:8545/"
//         // ); 
//         const provider = new ethers.JsonRpcProvider(
//           "https://rpc.anghscan.org/"
//         );

//         const contract = new ethers.Contract(USDTAddress, erc20Abi, provider);

//         const balance = await contract.balanceOf(walletAddress);
//         const decimals = await contract.decimals();
//         const formatted = formatUnits(balance, decimals);
//         setUsdtBalance(formatted);


//       } catch (error) {
//         console.log(error)
//         showError("Something went wrong while fetching the balance.");
//       } finally {
//         setBalanceLoading(false);
//       }
//     };

//     isConnected ? getPrice() : setUsdtBalance(0);
//   }, [isConnected, refetch]);


// const handlePreview = () => {
//   if (!signer) {
//     showError("Please connect your wallet first.");
//     return;
//   }

//   if (!amount || parseFloat(amount) <= 0) {
//     showError("Amount must be greater than 0!");
//     return;
//   }

//   const fee = 5; // 🔥 FIXED FEE
//   const total = parseFloat(amount) + fee;

//   // if (parseFloat(usdtBalance) < total) {
//   //   showError("Insufficient balance (Amount + $5 fee required)");
//   //   return;
//   // }

//   setBaseAmount(amount);
//   setFeeAmount(fee);
//   setTotalAmount(total);
//   setShowConfirm(true);
// };



  
//   const handleSubmit = async () => {
//     try {
//       if (!signer) {
//         showError("Please connect your wallet first.");
//         return;
//       }

//       if (!amount || parseFloat(amount) <= 0) {
//         showError("Amount must be greater than 0!");
//         return;
//       }

//       if (ref && ref.toLowerCase() == walletAddress.toLowerCase()) {
//         {
//           showError("Referrer and investor can not be same.");
//           return;
//         }
//       }

//       const referralAddress =
//         ref && ethers.isAddress(ref) ? ref : companyWalletAddress;

//       if (!ethers.isAddress(referralAddress)) {
//         showError("Invalid referral address!");
//         return;
//       }

//       setLoading(true);
//       const tokenContract = new ethers.Contract(USDTAddress, erc20Abi, signer);
//       const contract = new ethers.Contract(contractAddress, contractAbi, signer);
//       console.log("1")
//       // const feeIsApplicable = await contract.hasPaidPlan(walletAddress);
//       // const amt = feeIsApplicable ? parseFloat(amount) + 5 : amount;
//       // console.log({ amt })
//       // changes value 
//       // const value = ethers.parseUnits(amount.toString(), 18);

// const fee = 5; // 🔥 fixed fee
// const totalAmount = parseFloat(amount) + fee;

// const value = ethers.parseUnits(totalAmount.toString(), 18);

// // if (parseFloat(usdtBalance) < totalAmount) {
// //   showError("Insufficient balance (Amount + $5 fee required)");
// //   return;
// // }

//       // console.log({ value })
//       // console.log({ contractAddress })

//       const tx = await tokenContract.approve(contractAddress, value);
//       await tx.wait();
//       // alert(value)
//       // alert(referralAddress)
//       // console.log({ value, referralAddress })
//       const tx2 = await contract.investSaving(value, referralAddress, {
//         gasLimit: 500000,
//       });
//       await tx2.wait();

//       showSuccess(`Successfully invested ${amount} USDT into the Saving Box!`);
//       setAmount("");
//       navigate("/saving/orders")
//     } catch (error) {
//       console.error(error);
//       showError("Transaction failed.");
//     } finally {
//       setLoading(false);
//       setRefetch((prev) => !prev)
//     }
//   };

//   return (
//     <>
//     <div className="min-h-screen flex items-center justify-center px-2">
//       <div className="max-w-xl rounded-3xl p-0.5 w-full bg-gradient-to-tr from-[#0afcb3] via-[#0891e0] to-[#08e7d5]">
//         <div className="bg-black p-5 rounded-3xl flex flex-col gap-3">
//           <h2 className="text-2xl font-bold bg-gradient-to-r from-[#00BFFF] to-[#00FFFF] text-transparent bg-clip-text">
//             Saving Box Investment
//           </h2>

//           <div className="bg-slate-600 p-1 rounded-xl">
//             <div className="flex gap-2 px-2 bg-slate-600 rounded-lg items-center">
//               <input
//                 value={amount}
//                 onChange={(e) => setAmount(e.target.value)}
//                 disabled={loading}
//                 className="flex-1 border-none py-2.5 focus:outline-none text-lg focus:text-[#00FFFF] font-semibold bg-transparent"
//                 type="number"
//                 placeholder="Enter amount (BTRX)"
//               />
//             </div>
//           </div>

//           <div className="flex justify-between">
//             <span className="font-semibold">Amount</span>
//             <span>
//               <span className="text-gray-400">Balance</span>{" "}
//               {balanceLoading ? "0.0000" : parseFloat(usdtBalance).toFixed(4)} -
//               BTRX
//             </span>
//           </div>

//           {isConnected ? (
//             <button
//               // onClick={handleSubmit}
//               onClick={handlePreview}
//               disabled={loading}
//               className="disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-tr from-[#00BFFF] to-[#00FFFF] w-full py-2 rounded-full font-bold text-black/80 
//               cursor-pointer hover:scale-103 hover:-translate-y-0.5 transition ease-in-out duration-200"
//             >
//               {loading ? (
//                 <span className="loading loading-spinner loading-md"></span>
//               ) : (
//                 "Invest Now"
//               )}
//             </button>
//           ) : (
//             <button
//               onClick={() => { showModal(true); }}
//               className="bg-gradient-to-tr from-[#00BFFF] to-[#00FFFF] mt-3 w-full py-2 rounded-full font-bold text-black/90 
//               cursor-pointer hover:scale-103 hover:-translate-y-0.5 transition ease-in-out duration-200"
//             >
//               Connect Wallet
//             </button>
//           )}

//         </div>
//       </div>
//     </div>

// {/* Modal Start */}

//       {showConfirm && (
//         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
//           <div className="bg-white text-black rounded-xl p-5 w-[320px]">
//             <h3 className="font-bold text-lg mb-3">
//               Confirm Investment
//             </h3>

//             <div className="flex justify-between font-semibold">
//               <span>Base Amount</span>
//               <span>{baseAmount} BTRX</span>
//             </div>
//             <div className="flex justify-between font-semibold">
//               <span>Fee </span>
//               <span>{feeAmount} BTRX</span>
//             </div>
//             <div className="flex justify-between font-bold mt-2">
//               <span>Total</span>
//               <span>{totalAmount} BTRX</span>
//             </div>

//             <button
//               onClick={handleSubmit}
//               disabled={loading}
//               className="mt-4 w-full py-2 rounded-full bg-gradient-to-tr from-[#00BFFF] to-[#00FFFF] font-bold disabled:opacity-50"
//             >
//               {loading ? "Processing..." : "Submit"}
//             </button>

//             <button
//               onClick={() => setShowConfirm(false)}
//               className="mt-2 w-full text-sm text-gray-500"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       )}


// </>

//   );
// }

// export default Form;



