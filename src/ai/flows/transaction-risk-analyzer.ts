'use server';
/**
 * @fileOverview An AI agent for analyzing pending crypto transactions for risks and malicious contract signatures.
 *
 * - analyzeTransactionRisk - A function that handles the transaction risk analysis process.
 * - TransactionRiskAnalyzerInput - The input type for the analyzeTransactionRisk function.
 * - TransactionRiskAnalyzerOutput - The return type for the analyzeTransactionRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionRiskAnalyzerInputSchema = z.object({
  senderAddress: z.string().describe('The blockchain address initiating the transaction.'),
  recipientAddress: z.string().describe('The blockchain address receiving the funds or interacting with the smart contract.'),
  amount: z.string().describe('The amount of cryptocurrency involved in the transaction (e.g., "0.5" or "100").'),
  currency: z.string().describe('The symbol of the cryptocurrency (e.g., "ETH", "USDT", "BTC").'),
  network: z.string().describe('The blockchain network on which the transaction is occurring (e.g., "Ethereum Mainnet", "Polygon", "Binance Smart Chain").'),
  transactionType: z.string().optional().describe('The type of transaction, e.g., "transfer", "contract_call", "NFT_mint".'),
  contractAddress: z.string().optional().describe('The address of the smart contract being interacted with, if applicable.'),
  contractData: z.string().optional().describe('The raw hexadecimal input data for a smart contract call, if applicable. This often contains function selector and encoded parameters.'),
  currentGasFee: z.string().optional().describe('The estimated gas fee for the transaction, in native network currency.'),
  slippageTolerance: z.string().optional().describe('The maximum acceptable slippage for swap transactions, as a percentage (e.g., "0.5%").'),
  knownThreatDatabase: z.array(z.string()).optional().describe('A simulated list of known malicious addresses or contract patterns. If available, use this to identify threats. Example: ["0xdeadbeef...", "flash_loan_attack_pattern"]'),
});
export type TransactionRiskAnalyzerInput = z.infer<typeof TransactionRiskAnalyzerInputSchema>;

const TransactionRiskAnalyzerOutputSchema = z.object({
  riskLevel: z.enum(['none', 'low', 'medium', 'high', 'critical']).describe('The overall risk assessment of the transaction.'),
  summary: z.string().describe('A concise, human-readable summary of the transaction and its risk.'),
  potentialThreats: z.array(z.string()).describe('A list of specific potential threats or red flags identified in the transaction, if any.'),
  maliciousSignatureDetected: z.boolean().describe('True if the transaction involves patterns or contract data that strongly suggest a known malicious contract interaction or signature, false otherwise. Note: This is based on pattern analysis, not cryptographic verification.'),
  recommendations: z.array(z.string()).describe('Actionable advice or recommendations for the user based on the risk assessment.'),
});
export type TransactionRiskAnalyzerOutput = z.infer<typeof TransactionRiskAnalyzerOutputSchema>;

export async function analyzeTransactionRisk(input: TransactionRiskAnalyzerInput): Promise<TransactionRiskAnalyzerOutput> {
  return transactionRiskAnalyzerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transactionRiskAnalyzerPrompt',
  input: {schema: TransactionRiskAnalyzerInputSchema},
  output: {schema: TransactionRiskAnalyzerOutputSchema},
  prompt: `You are an expert blockchain security analyst working for CypherGuard Wallet, tasked with analyzing pending cryptocurrency transactions for risks and malicious intent. Your goal is to provide a clear, human-readable risk assessment before the user approves the transaction.\n\nAnalyze the following transaction details and provide a comprehensive risk assessment. Pay close attention to contract interactions and data, looking for suspicious patterns or known malicious indicators.\n\nPrioritize user safety and provide actionable advice.\n\nTransaction Details:\n- Sender Address: {{{senderAddress}}}\n- Recipient Address: {{{recipientAddress}}}\n- Amount: {{{amount}}} {{{currency}}}\n- Network: {{{network}}}\n{{#if transactionType}}- Transaction Type: {{{transactionType}}}{{/if}}\n{{#if contractAddress}}- Contract Address: {{{contractAddress}}}{{/if}}\n{{#if contractData}}- Contract Data (Hex): {{{contractData}}}{{/if}}\n{{#if currentGasFee}}- Estimated Gas Fee: {{{currentGasFee}}} {{currency}}{{/if}}\n{{#if slippageTolerance}}- Slippage Tolerance: {{{slippageTolerance}}}{{/if}}\n{{#if knownThreatDatabase}}\n- Known Threat Database Matches (Simulated): {{#each knownThreatDatabase}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}\n{{/if}}\n\nBased on the above information, determine the:\n1.  'riskLevel': none, low, medium, high, or critical.\n2.  'summary': A concise explanation of the transaction and its safety.\n3.  'potentialThreats': A list of any identified suspicious elements or red flags.\n4.  'maliciousSignatureDetected': A boolean indicating if patterns strongly suggest a malicious contract interaction. This is based on analysis of the provided data and does not imply cryptographic verification. Assume 'true' if the contract data or recipient address shows clear signs of phishing, drainer, or known malicious patterns.\n5.  'recommendations': Actionable steps or warnings for the user.\n\nConsider the following general principles for assessment:\n- High amount, unknown recipient, or unknown contract: Increase risk.\n- Presence of contractData, especially complex or unusual data: Higher scrutiny needed. Look for common malicious function selectors (e.g., 'approve' with large allowance to unknown address, 'permit', 'transferFrom' to unusual recipients) or opaque contract interactions.\n- Absence of contractAddress for a contract-like transaction type: Red flag.\n- High slippage tolerance for a swap: Indicates potential for front-running or MEV attacks.\n- If 'knownThreatDatabase' is provided and contains matches: This significantly increases risk.\n\nProvide your response in JSON format.`,
});

const transactionRiskAnalyzerFlow = ai.defineFlow(
  {
    name: 'transactionRiskAnalyzerFlow',
    inputSchema: TransactionRiskAnalyzerInputSchema,
    outputSchema: TransactionRiskAnalyzerOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
