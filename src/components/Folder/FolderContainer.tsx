import React, { useState, useCallback, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './FolderColors.css';
import './FolderTypography.css';
import './FolderTexture.css';
import './FolderMicroPolish.css';
import './FolderLayout.css';

interface FolderState {
  folderState: 'closed' | 'opening' | 'open';
  currentPageIndex: number;
  totalDocuments: number;
  threadState: 'idle' | 'invited' | 'tension' | 'relaxed';
  isTransitioning: boolean;
  hasSeenInvitation: boolean;
}

interface FolderContainerProps {
  totalDocuments?: number;
}

const FolderContainer: React.FC<FolderContainerProps> = ({ totalDocuments = 3 }) => {
  const [state, setState] = useState<FolderState>({
    folderState: 'closed',
    currentPageIndex: 0,
    totalDocuments,
    threadState: 'idle',
    isTransitioning: false,
    hasSeenInvitation: false,
  });

  const handleThreadClick = useCallback(() => {
    if (state.folderState !== 'closed' || state.isTransitioning) return;

    setState(prev => ({
      ...prev,
      folderState: 'opening',
      isTransitioning: true,
      threadState: 'tension',
    }));
    
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        folderState: 'open',
        isTransitioning: false,
        threadState: 'relaxed',
      }));
    }, 1200);
  }, [state.folderState, state.isTransitioning]);

  const handlePageTurn = useCallback(() => {
    if (state.folderState !== 'open' || state.isTransitioning || state.currentPageIndex >= state.totalDocuments - 1) return;

    setState(prev => ({
      ...prev,
      isTransitioning: true,
      currentPageIndex: prev.currentPageIndex + 1,
    }));
    
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        isTransitioning: false,
      }));
    }, 2100);
  }, [state.folderState, state.isTransitioning, state.currentPageIndex, state.totalDocuments]);

  return (
    <div className="folder-container">
      <FolderCovers 
        folderState={state.folderState}
      />
      
      <ThreadButton 
        threadState={state.threadState}
        folderState={state.folderState}
        hasSeenInvitation={state.hasSeenInvitation}
        onThreadClick={handleThreadClick}
      />
      
      <DocumentStack 
        folderState={state.folderState}
        currentPageIndex={state.currentPageIndex}
        totalDocuments={state.totalDocuments}
        isTransitioning={state.isTransitioning}
        onPageTurn={handlePageTurn}
      />
    </div>
  );
};

interface FolderCoversProps {
  folderState: 'closed' | 'opening' | 'open';
}

const FolderCovers: React.FC<FolderCoversProps> = ({ folderState }) => {
  const leftCoverRef = useRef<HTMLDivElement>(null);
  const rightCoverRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    if (folderState === 'opening' && leftCoverRef.current && rightCoverRef.current) {
      timelineRef.current = gsap.timeline({
        onComplete: () => {
          timelineRef.current = null;
        }
      });
      
      timelineRef.current
        .set(leftCoverRef.current, { transformPerspective: 1000 })
        .set(rightCoverRef.current, { transformPerspective: 1000 })
        .to(leftCoverRef.current, {
          rotationY: -120,
          duration: 1.2,
          ease: 'power2.inOut',
          transformOrigin: 'left center',
        })
        .to(rightCoverRef.current, {
          rotationY: 120,
          duration: 1.2,
          ease: 'power2.inOut',
          transformOrigin: 'right center',
        }, 0);
    }
  }, [folderState]);

  return (
    <div className="folder-covers">
      <div ref={leftCoverRef} className="cover-left" />
      <div ref={rightCoverRef} className="cover-right" />
    </div>
  );
};

interface ThreadButtonProps {
  threadState: 'idle' | 'invited' | 'tension' | 'relaxed';
  folderState: 'closed' | 'opening' | 'open';
  hasSeenInvitation: boolean;
  onThreadClick: () => void;
}

const ThreadButton: React.FC<ThreadButtonProps> = ({
  threadState,
  folderState,
  hasSeenInvitation,
  onThreadClick,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const invitationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    if (!hasSeenInvitation && folderState === 'closed' && buttonRef.current) {
      invitationTimeoutRef.current = setTimeout(() => {
        if (buttonRef.current) {
          timelineRef.current = gsap.timeline({
            onComplete: () => {
              setState(prev => ({ ...prev, hasSeenInvitation: true }));
              timelineRef.current = null;
            }
          });
          
          timelineRef.current
            .to(buttonRef.current, {
              y: -3,
              duration: 0.3,
              ease: 'power2.out',
            })
            .to(buttonRef.current, {
              y: 0,
              duration: 0.3,
              ease: 'power2.in',
            });
        }
      }, 800);
    }

    return () => {
      if (invitationTimeoutRef.current) {
        clearTimeout(invitationTimeoutRef.current);
      }
    };
  }, [hasSeenInvitation, folderState]);

  useEffect(() => {
    if (threadState === 'tension' && buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: 1.1,
        duration: 0.2,
        ease: 'power2.out',
      });
    } else if (threadState === 'relaxed' && buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: 1,
        duration: 0.3,
        ease: 'power2.inOut',
      });
    }
  }, [threadState]);

  return (
    <button 
      ref={buttonRef}
      className="thread-button"
      onClick={onThreadClick}
      disabled={folderState !== 'closed'}
      aria-label="Open folder"
    >
      <span className="label">Open</span>
    </button>
  );
};

interface DocumentStackProps {
  folderState: 'closed' | 'opening' | 'open';
  currentPageIndex: number;
  totalDocuments: number;
  isTransitioning: boolean;
  onPageTurn: () => void;
}

const DocumentStack: React.FC<DocumentStackProps> = ({
  folderState,
  currentPageIndex,
  totalDocuments,
  isTransitioning,
  onPageTurn,
}) => {
  if (folderState !== 'open') return null;

  return (
    <div className="document-stack">
      {Array.from({ length: totalDocuments }, (_, index) => (
        <DocumentPage
          key={index}
          documentIndex={index}
          isActive={index === currentPageIndex}
          isBelow={index < currentPageIndex}
          isAbove={index > currentPageIndex}
          isTransitioning={isTransitioning}
          onPageTurn={onPageTurn}
        />
      ))}
    </div>
  );
};

interface DocumentPageProps {
  documentIndex: number;
  isActive: boolean;
  isBelow: boolean;
  isAbove: boolean;
  isTransitioning: boolean;
  onPageTurn: () => void;
}

const DocumentPage: React.FC<DocumentPageProps> = ({
  documentIndex,
  isActive,
  isBelow,
  isAbove,
  isTransitioning,
  onPageTurn,
}) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleTopEdgeClick = useCallback(() => {
    if (!isActive || isTransitioning) return;

    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    if (pageRef.current) {
      timelineRef.current = gsap.timeline({
        onComplete: () => {
          setTimeout(() => {
            timelineRef.current = null;
          }, 300);
        }
      });
      
      timelineRef.current
        .set(pageRef.current, { transformPerspective: 1000 })
        .to(pageRef.current, {
          rotationY: 180,
          duration: 1.8,
          ease: 'power2.inOut',
          transformOrigin: 'right center',
        })
        .to(pageRef.current, {
          y: 2,
          duration: 0.15,
          ease: 'power2.out',
        })
        .to(pageRef.current, {
          y: 0,
          duration: 0.15,
          ease: 'power2.in',
        });
    }

    onPageTurn();
  }, [isActive, isTransitioning, onPageTurn]);

  useEffect(() => {
    if (!isActive && timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
  }, [isActive]);

  const getDocumentContent = (index: number) => {
    const documents = [
      {
        name: "Alexandra Chen",
        role: "Creative Director",
        summary: "Award-winning designer with expertise in brand identity and digital experiences. Led projects for Fortune 500 companies and emerging startups.",
        context: "Based in San Francisco with a background in fine arts and interactive design."
      },
      {
        name: "Portfolio Introduction",
        role: "Selected Works 2019-2024",
        summary: "A curated collection spanning brand identity, web design, and interactive installations. Each project represents thoughtful collaboration and strategic thinking.",
        context: "Work explores the intersection of technology and human emotion."
      },
      {
        name: "Contact & Availability",
        role: "Current Opportunities",
        summary: "Open to select consulting projects and creative partnerships. Particularly interested in brands with strong ethical foundations and innovative visions.",
        context: "Available for freelance projects starting Q2 2024."
      }
    ];

    return documents[index] || documents[0];
  };

  const content = getDocumentContent(documentIndex);

  return (
    <div 
      ref={pageRef}
      className={`document-page ${isActive ? 'isActive' : ''} ${isBelow ? 'isBelow' : ''} ${isAbove ? 'isAbove' : ''}`}
    >
      <div 
        className="top-edge-interaction"
        onClick={handleTopEdgeClick}
        tabIndex={isActive && !isTransitioning ? 0 : -1}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTopEdgeClick();
          }
        }}
      />
      
      <div className="document-content">
        <div className="name">{content.name}</div>
        
        <div className="document-section">
          <div className="section-label">Identity</div>
          <div className="metadata">{content.role}</div>
        </div>
        
        <div className="document-section">
          <div className="section-label">Summary</div>
          <p>{content.summary}</p>
        </div>
        
        <div className="document-section">
          <div className="section-label">Context</div>
          <p>{content.context}</p>
        </div>
      </div>
    </div>
  );
};

export default FolderContainer;