import TopNav from './TopNav';
import MainPageContainer from './mainpagecontainer';

export default function DefaultPanel({ toggleNavbar, isCollapsed, children }) {
  return (
    <div className="flex h-full w-full flex-col bg-white">
      <TopNav toggleNavbar={toggleNavbar} isCollapsed={isCollapsed} />
      <div className="flex flex-1 overflow-hidden">
        <MainPageContainer>
          {children}
        </MainPageContainer>
      </div>
    </div>
  );
}
