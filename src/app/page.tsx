"use client";

import { useState, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import DarkVeil from "@/components/landing-page/darkveil";
import FeaturesSection from "@/components/landing-page/feature";
import ProcessStepper from "@/components/landing-page/vertical_stepper";
import StackLandingpage from "@/components/landing-page/stack-landingpage";
import DarkModeToogle from "@/components/dark-mode-toggle";
const navigation = [
  { name: "Fonctionnalités", href: "#features" },
  { name: "Comment ça marche", href: "#how" },
  { name: "Technologies", href: "#stack" },
];

export default function Example() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <section className="bg-accent">
      <header className="absolute inset-x-0 top-0 z-50">
        <nav
          aria-label="Global"
          className="flex items-center justify-between p-6 lg:px-8"
        >
          <div className="flex lg:flex-1">
            <a href="#" className="-m-1.5 p-1.5">
              <h1 className="text-2xl text-white font-bold">Studia</h1>
              {/*<img*/}
              {/*    alt=""*/}
              {/*    src="https://tailwindcss.com/plus-assets/img/logos/mark.svg?color=indigo&shade=500"*/}
              {/*    className="h-8 w-auto"*/}
              {/*/>*/}
            </a>
            <div className="flex items-end-safe ml-3">
              <DarkModeToogle />
            </div>
          </div>
          <div className="flex lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-200"
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm/6 font-semibold text-white"
              >
                {item.name}
              </a>
            ))}
          </div>
          <div className="hidden lg:flex lg:flex-1 lg:justify-end">
            <div className="flex items-center gap-3">
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="text-white hover:text-landingpage font-medium"
                >
                  Dashboard
                </Link>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
            </div>

            <div className="flex items-center gap-3">
              <SignedOut>
                <Link
                  href="/sign-in"
                  className="text-white hover:text-landingpage font-medium"
                >
                  Se connecter
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-landingpage text-white px-4 py-2 rounded-lg hover:bg-landingpage_hover transition-colors"
                >
                  Créer un compte
                </Link>
              </SignedOut>
            </div>
          </div>
        </nav>

        {/* Remplacement: Dialog + Transition pour une ouverture plus fluide */}
        <Transition show={mobileMenuOpen} as={Fragment}>
          <Dialog as="div" className="lg:hidden" onClose={setMobileMenuOpen}>
            {/* Overlay en fondu */}
            <Transition.Child
              as={Fragment}
              enter="transition-opacity duration-200"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-150"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
            </Transition.Child>

            {/* Panneau qui glisse */}
            <div className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-sm">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-200"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="h-full overflow-y-auto bg-black p-6 sm:ring-1 sm:ring-gray-100/10">
                  <div className="flex items-center justify-between ">
                    <div className="">
                      <DarkModeToogle />
                    </div>
                    <a href="#" className="-m-1.5 p-1.5">
                      <span className="sr-only">Studia</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="-m-2.5 rounded-md p-2.5 text-gray-200 "
                    >
                      <span className="sr-only">Close menu</span>
                      <XMarkIcon aria-hidden="true" className="size-6" />
                    </button>
                  </div>

                  <div className="mt-6 flow-root transition-transform">
                    <div className="-my-6 divide-y divide-white/10 animation">
                      <div className="space-y-2 py-6 ">
                        {navigation.map((item) => (
                          <a
                            key={item.name}
                            href={item.href}
                            className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:bg-white/5"
                          >
                            {item.name}
                          </a>
                        ))}
                      </div>
                      <div className="py-6">
                        <div className="flex gap-3 flex-row justify-between">
                          <SignedIn>
                            <UserButton afterSignOutUrl="/" />
                            <Link
                              href="/dashboard"
                              className="text-white hover:text-landingpage font-medium"
                            >
                              Dashboard
                            </Link>
                          </SignedIn>
                        </div>

                        <div className="flex items-center gap-3 flex-row justify-around">
                          <SignedOut>
                            <Link
                              href="/sign-in"
                              className="text-white hover:text-landingpage font-medium"
                            >
                              Se connecter
                            </Link>
                            <Link
                              href="/sign-up"
                              className="bg-landingpage text-white px-4 py-2 rounded-lg hover:bg-landingpage_hover transition-colors"
                            >
                              Créer un compte
                            </Link>
                          </SignedOut>
                        </div>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </Dialog>
        </Transition>
      </header>

      <div className="relative isolate">
        <div className="relative mx-auto max-w-2xl px-6 py-55 h-screen">
          <div className="text-center">
            <h1 className="text-5xl font-semibold tracking-tight text-balance text-white sm:text-7xl">
              Notes d&apos;étude alimentées par l&apos;IA
            </h1>
            <p className="mt-8 text-lg font-medium text-pretty text-gray-200 sm:text-xl/8">
              Transformez vos enregistrements de cours, manuels et notes en
              puissants supports d&apos;étude grâce à notre assistant IA de
              nouvelle génération.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <SignedIn>
                <div className="space-y-4">
                  <p className="text-lg text-gray-300">Bienvenue !</p>
                  <Link
                    href="/dashboard"
                    className="inline-block bg-landingpage text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-landingpage_hover transition-colors"
                  >
                    Accéder à mon dashboard
                  </Link>
                </div>
              </SignedIn>
              <SignedOut>
                <div className="space-x-4 space-y-4">
                  <Link
                    href="/sign-up"
                    className="inline-block bg-landingpage text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-landingpage_hover transition-colors"
                  >
                    Commencer gratuitement
                  </Link>
                  <Link
                    href="/sign-in"
                    className="inline-block bg-white text-landingpage px-8 py-4 rounded-lg text-lg font-medium border-2 border-landingpage hover:bg-blue-50 transition-colors"
                  >
                    Se connecter
                  </Link>
                </div>
              </SignedOut>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 overflow-hidden w-screen max-w-full h-screen">
          <DarkVeil />
        </div>

        <div className="relative mx-auto bg-background">
          <FeaturesSection />
        </div>
        <div className="relative mx-auto px-2 bg-background">
          <ProcessStepper />
        </div>
        <div className="relative mx-auto bg-background">
          <StackLandingpage />
        </div>
      </div>
    </section>
  );
}
