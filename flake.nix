{
  description = "Labetkm Frontend Development Environment";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
  
    let
      system = "aarch64-darwin";
      pkgs = nixpkgs.legacyPackages.${system};
    in {
      devShells.${system}.default = pkgs.mkShellNoCC {
        buildInputs = with pkgs; [
          pkgs.bun
          pkgs.tailwindcss
          pkgs.nodePackages.typescript
          pkgs.nodePackages.eslint
          pkgs.nodePackages.prettier
        ];
    };
  };
}
