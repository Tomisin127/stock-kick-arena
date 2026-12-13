// Real Base DeFi integrations used for one-click deposits from the game.
import { encodePacked, parseAbi } from "viem";

export function requireSuccessfulTransaction(receipt: { status: "success" | "reverted" }) {
  if (receipt.status !== "success") throw new Error("Transaction failed on Base. No payment or deposit was completed.");
}

export const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const; // Base USDC
export const USDC_DECIMALS = 6;
export const AAVE_POOL = "0xA238Dd80C259a72e81d7e4664a9801593F98d1c5" as const;
export const AERO_ROUTER = "0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43" as const;
export const AERO_FACTORY = "0x420DD381b31aEf6683db6B902084cB0FFECe40Da" as const;

// Uniswap V3 on Base
export const UNI_ROUTER = "0x2626664c2603336E57B271c5C0b26F421741e481" as const; // SwapRouter02
export const UNI_QUOTER = "0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a" as const; // QuoterV2
export const UNI_FACTORY = "0x33128a8fC17869897dcE68Ed026d694621f6FDfD" as const;
export const WETH = "0x4200000000000000000000000000000000000006" as const;
export const UNI_FEES = [100, 500, 3000, 10000] as const;

export type UniPath = {
  path: `0x${string}`;
  tokens: readonly `0x${string}`[];
  fees: readonly number[];
};

export function uniPoolKey(tokenA: string, tokenB: string, fee: number) {
  const [first, second] = [tokenA.toLowerCase(), tokenB.toLowerCase()].sort();
  return `${first}:${second}:${fee}`;
}

export function buildUniRouteCandidates(tokenIn: `0x${string}`, tokenOut: `0x${string}`): UniPath[] {
  if (tokenIn.toLowerCase() === tokenOut.toLowerCase()) return [];
  const routes: UniPath[] = [];
  for (const fee of UNI_FEES) {
    routes.push({
      path: encodePacked(["address", "uint24", "address"], [tokenIn, fee, tokenOut]),
      tokens: [tokenIn, tokenOut],
      fees: [fee],
    });
  }
  for (const via of [USDC, WETH] as const) {
    if (via.toLowerCase() === tokenIn.toLowerCase() || via.toLowerCase() === tokenOut.toLowerCase()) continue;
    for (const feeIn of UNI_FEES) {
      for (const feeOut of UNI_FEES) {
        routes.push({
          path: encodePacked(["address", "uint24", "address", "uint24", "address"], [tokenIn, feeIn, via, feeOut, tokenOut]),
          tokens: [tokenIn, via, tokenOut],
          fees: [feeIn, feeOut],
        });
      }
    }
  }
  return routes;
}

export const quoterAbi = parseAbi([
  "function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)",
  "function quoteExactInput(bytes path, uint256 amountIn) returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)",
]);
export const uniRouterAbi = parseAbi([
  "function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) payable returns (uint256 amountOut)",
  "function exactInput((bytes path, address recipient, uint256 amountIn, uint256 amountOutMinimum)) payable returns (uint256 amountOut)",
]);
export const uniFactoryAbi = parseAbi(["function getPool(address tokenA, address tokenB, uint24 fee) view returns (address)"]);

export const aaveAbi = parseAbi(["function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)"]);
export const aavePoolViewAbi = parseAbi(["function getReservesList() view returns (address[])"]);
export const vaultAbi = parseAbi(["function deposit(uint256 assets, address receiver) returns (uint256)"]);
export const aeroFactoryAbi = parseAbi(["function getPool(address tokenA, address tokenB, bool stable) view returns (address)"]);
export const aeroRouterAbi = parseAbi([
  "function quoteAddLiquidity(address tokenA, address tokenB, bool stable, address _factory, uint256 amountADesired, uint256 amountBDesired) view returns (uint256 amountA, uint256 amountB, uint256 liquidity)",
  "function addLiquidity(address tokenA, address tokenB, bool stable, uint256 amountADesired, uint256 amountBDesired, uint256 amountAMin, uint256 amountBMin, address to, uint256 deadline) returns (uint256, uint256, uint256)",
]);
