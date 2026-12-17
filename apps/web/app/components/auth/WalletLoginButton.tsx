'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Wallet, RefreshCw } from 'lucide-react';
import { useAccount, useSignMessage } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { toast } from 'sonner';

interface WalletLoginButtonProps {
  label?: string;
  disabled?: boolean;
  onError?: (msg: string) => void;
}

export function WalletLoginButton({
  label = 'Continue with Ethereum Wallet',
  disabled = false,
  onError,
}: WalletLoginButtonProps) {
  const { address, isConnected, chain } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { signMessageAsync } = useSignMessage();

  const [step, setStep] = useState<'idle' | 'signing' | 'verifying'>('idle');
  const pendingAfterConnectRef = useRef(false);

  const performSiweLogin = useCallback(
    async (walletAddress: string, chainId: number) => {
      setStep('signing');
      onError?.('');

      try {
        const nonceRes = await fetch('/api/auth/wallet/nonce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address: walletAddress, chainId }),
        });
        const nonceData = await nonceRes.json();
        if (!nonceRes.ok || !nonceData?.message) {
          throw new Error(nonceData?.message || 'Could not initialize wallet sign-in');
        }

        const signature = await signMessageAsync({
          account: walletAddress as `0x${string}`,
          message: nonceData.message,
        });

        setStep('verifying');
        const verifyRes = await fetch('/api/auth/wallet/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address: walletAddress,
            message: nonceData.message,
            signature,
            chainId,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData?.ok) {
          throw new Error(verifyData?.message || 'Wallet sign-in verification failed');
        }

        toast.success('Signed in with your Ethereum wallet!');
        window.location.href = '/dashboard';
      } catch (err: any) {
        const rawMsg = err?.shortMessage || err?.message || 'Wallet sign-in cancelled';
        const friendlyMsg =
          rawMsg.toLowerCase().includes('rejected') || rawMsg.toLowerCase().includes('denied')
            ? 'Wallet signature request was cancelled.'
            : rawMsg;
        onError?.(friendlyMsg);
        toast.error(friendlyMsg);
        setStep('idle');
      }
    },
    [onError, signMessageAsync]
  );

  // If user clicked button while disconnected, automatically continue once RainbowKit connects
  useEffect(() => {
    if (pendingAfterConnectRef.current && isConnected && address) {
      pendingAfterConnectRef.current = false;
      performSiweLogin(address, chain?.id || 1);
    }
  }, [isConnected, address, chain?.id, performSiweLogin]);

  const handleClick = () => {
    if (disabled || step !== 'idle') return;
    if (isConnected && address) {
      performSiweLogin(address, chain?.id || 1);
      return;
    }

    if (openConnectModal) {
      pendingAfterConnectRef.current = true;
      openConnectModal();
    } else {
      const msg = 'No Web3 wallet modal available. Please install MetaMask or Coinbase Wallet.';
      onError?.(msg);
      toast.error(msg);
    }
  };

  const isBusy = step !== 'idle';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isBusy}
      className="mt-2.5 w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#faf9f5] hover:border-[#075945] text-[#1c201e] font-semibold text-sm transition-all duration-150 shadow-xs cursor-pointer disabled:opacity-60"
    >
      {isBusy ? (
        <span className="inline-flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-[#075945]" />
          <span>
            {step === 'signing' ? 'Confirm signature in wallet...' : 'Verifying wallet...'}
          </span>
        </span>
      ) : (
        <>
          <Wallet className="w-4 h-4 text-[#075945]" />
          <span>
            {isConnected && address
              ? `${label} (${address.slice(0, 6)}...${address.slice(-4)})`
              : label}
          </span>
        </>
      )}
    </button>
  );
}
